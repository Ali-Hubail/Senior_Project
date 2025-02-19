import { TRPCRouterRecord } from '@trpc/server';
import { protectedProcedure } from '../trpc';
import { z } from 'zod';
import { sql, asc, eq, and } from 'drizzle-orm';
import { ideas, ideaMembers, ideaRequests, capstoneMembershipRequest, users, majors, departments } from '../../../db/src/schema'; // Import the ideas schema


// Zod schema for request validation
const ideaSchema = z.object({
    title: z.string().min(5).max(100, 'Title must not exceed 100 characters'),
    description: z.string().min(25, 'Description must be at least 25 characters long'),

    //TODO: Add image URL validation once the upload service is available
    // image: z.string().url().optional(),
    
    creatorId: z.string(),
});
// Majors and Departments included in the capstone program
const CAPSTONE_DEPARTMENTS = {
    "COE": "Computer Engineering",
    "CS": "Information & Computer Science",
    "ISE": "Industrial and Systems Engineering",
    "CHE": "Chemical Engineering",
    "AE": "Aerospace Engineering",
    "EE": "Electrical Engineering",
    "CE": "Civil & Environment Engineering",
    "ME": "Mechanical Engineering",
    "CIE": "Control & Instrumentation Engineering",
    "MSE": "Material Sciences and Engineering",
    "ARE": "Arch. Engg & Construction Mgt",
    "BIOE": "Bioengineering", 

    // Add more majors-departments as needed
};

// Mapping certain majors to be treated as the same department
const DEPARTMENT_GROUPS: Record<string, string> = {
    "COE": "CS_DEPARTMENT",
    "CS": "CS_DEPARTMENT",
    "ISE": "ISE_DEPARTMENT",
    // Add more grouped majors as needed
};

// type idea = z.infer<typeof ideaSchema>;


export const capstoneRouter = {

    // * GET endpoints

    // get all ideas for the landing page cards
    getAllIdeas: protectedProcedure
    .input(z.boolean().optional()) // Accepts a boolean input, defaults to optional
    .query(async ({ ctx, input }) => {
      // Base query to fetch ideas with member count
        const query = ctx.db
        .select({
            id: ideas.id,
            title: ideas.title,
            description: ideas.description,
            number_of_students: sql`COUNT(${ideaMembers.user_id})`.as("number_of_students"),
        })
        .from(ideas)
        .leftJoin(ideaMembers, sql`${ideas.id} = ${ideaMembers.idea_id}`)
        .groupBy(ideas.id)
        .orderBy(asc(ideas.title));

      // Apply filter if the input is true
        const allIdeas = input === true 
        ? await query.having(sql`COUNT(${ideaMembers.user_id}) < 6`).execute() // Ensure valid SQL expression is passed
        : await query.execute(); // Execute without filter if input is false or undefined

    return allIdeas;
    }),

    // get specific detail of idea by its id
    getIdeaById: protectedProcedure
    .input((z.string().uuid() ))
    .query(async ({ ctx, input }) => { //expecting 'id' as input from the user
        // Query to fetch idea by id
        const idea = await ctx.db
        .select({
            id: ideas.id,
            title: ideas.title,
            description: ideas.description,
        })
        .from(ideas)
        .where(eq(ideas.id, input));

        if (!idea || idea.length === 0) {
            throw new Error('Idea not found');
        }
        return idea;
    }),

    // search idea by its title
    searchIdeas: protectedProcedure
    .input(z.object({ title: z.string().min(2).max(255) })) // Allows flexibility for future fields
    .query(async ({ ctx, input }) => {
    // Query to search for ideas by title and count students
    const ideasArray = await ctx.db
        .select({
        id: ideas.id,
        title: ideas.title,
        description: ideas.description,
        number_of_students: sql`COUNT(${ideaMembers.user_id})`.as("number_of_students"),
        })
        .from(ideas)
        .leftJoin(ideaMembers, sql`${ideas.id} = ${ideaMembers.idea_id}`)
        .where(sql`${ideas.title} ILIKE ${`%${input.title}%`}`)
        .groupBy(ideas.id)
        .orderBy(asc(ideas.title));

    if (ideasArray.length === 0) {
        throw new Error("No ideas found");
    }
    return ideasArray;
    }),

    // get the members of an idea
    getIdeaMembers: protectedProcedure
    .input(z.string().uuid())
    .query(async ({ ctx, input }) => {

        // TODO: this api should return the Name, Major, Profile image, Role of each member
        // we will return the student id to access the profile as well
    
        const members = await ctx.db
        .select({
            id: users.id,
            name: users.name,
            role: ideaMembers.role,
            major: users.major,
    })
    
    .from(ideaMembers)
    .where(eq(ideaMembers.idea_id, input))
    .leftJoin(users, sql`${users.id} = ${ideaMembers.user_id}`)
    .orderBy(asc(ideaMembers.role));

    return members;
    }),

    getUserStatus: protectedProcedure
    .input(z.string())
    .query(async ({ ctx, input }) => { // the input is the user id
        
        // ! retrieving the id from the session is better, make sure replace the id taken from the input
        // const userId = ctx.session.user.id;
        
        try {
            const profileStatus = await checkUserHasMajor(ctx, input);
            if (profileStatus) return profileStatus;

            const eligibilityStatus = await checkUserEligibility(ctx, input);
            if (eligibilityStatus.status !== "valid_user") return eligibilityStatus;

            const teamStatus = await checkUserIsNotInAnotherTeam(ctx, input);
            if (teamStatus) return teamStatus;

            const ideaStatus = await checkUserHasPostedIdea(ctx, input);
            if (ideaStatus) return ideaStatus;

            return { status: "new_user" }; 

        } catch (error: any) {
            return { status: "error", message: "An unexpected error occurred." }; 
        }
    }),


    // * POST endpoints

    // create a new idea
    postIdea: protectedProcedure
    .input(z.object({ idea: ideaSchema }))
    .mutation(async ({ ctx, input }) => {

        // ! retrieving the id from the session is better, make sure replace the id taken from the input
        // ! You are using the one from the input since it makes testing easier
        
        // const userId = ctx.session.user.id;
        const userId = input.idea.creatorId;

        // Run the prerequisite checks
        const profileStatus = await checkUserHasMajor(ctx, userId);
        if (profileStatus) return profileStatus;

        const eligibilityStatus = await checkUserEligibility(ctx, userId);
        if (eligibilityStatus.status !== "valid_user") return eligibilityStatus;

        const ideaStatus = await checkUserHasPostedIdea(ctx, userId);
        if (ideaStatus) return ideaStatus;

        const teamStatus = await checkUserIsNotInAnotherTeam(ctx, userId);
        if (teamStatus) return teamStatus;

        // Insert the new idea into the database
        const [newIdea] = await ctx.db.insert(ideas).values({
            title: input.idea.title,
            description: input.idea.description,
            creatorId: userId,
        }).returning({ id: ideas.id }); // Get the inserted idea's ID

        if (!newIdea) {
            throw new Error("Something went wrong, failed to create idea."); 
        }

        // Use the helper method to add the creator as "Admin" in the {idea_members} table
        await addUserToIdea(ctx, newIdea.id, userId, "Admin");

        return { status: "success", message: "Idea created successfully!", ideaId: newIdea.id }; // ✅ Success response
    }),


    requestToJoinTeam: protectedProcedure
    .input(z.object({ideaId: z.string(), userId: z.string()}))
    .mutation(async ({ ctx, input }) => {

        // ! retrieving the id from the session is better, make sure replace the id taken from the input
        // const userId = ctx.session.user.id;

        // Run the prerequisite checks
        const profileStatus = await checkUserHasMajor(ctx, input.userId);
        if (profileStatus) return profileStatus;

        const eligibilityStatus = await checkUserEligibility(ctx, input.userId);
        if (eligibilityStatus.status !== "valid_user") return eligibilityStatus;

        const ideaStatus = await checkUserHasPostedIdea(ctx, input.userId);
        if (ideaStatus) return ideaStatus;

        const teamStatus = await checkUserIsNotInAnotherTeam(ctx, input.userId);
        if (teamStatus) return teamStatus;

        const teamCheck = await checkTeamComposition(ctx, input.ideaId, eligibilityStatus.major!);
        if (teamCheck.status !== "valid_request") return teamCheck;

        const existingRequestStatus = await checkExistingRequest(ctx, input.userId, input.ideaId);
        if (existingRequestStatus) return existingRequestStatus;

        // Insert request into the database
        await ctx.db.insert(capstoneMembershipRequest).values({
            user_id: input.userId,
            capstone_id: input.ideaId,
            status: "pending",
            // requested_at: new Date(),
        }).execute();

        return { status: "request_successful" };
    }),


} satisfies TRPCRouterRecord;



/** 
 * *Section for Helper Methods
*/

// Checks if a user has completed their profile by selecting a major
const checkUserHasMajor = async (ctx: any, userId: string) => {
    const user = await ctx.db
        .select({ major: users.major })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1)
        .execute();

    if (!user.length || !user[0].major) {
        return { status: "incomplete_profile" }; 
    }
    return null;
};

// Checks if a user is already in another idea team or has posted an idea
const checkUserIsNotInAnotherTeam = async (ctx: any, userId: string) => {
    const memberCheck = await ctx.db
        .select({ count: sql`COUNT(*)`.as("count") })
        .from(ideaMembers)
        .where(sql`${ideaMembers.user_id} = ${userId} AND ${ideaMembers.role} = 'Participant'`)
        .execute();

    if ((memberCheck[0] as { count: number }).count > 0) {
        return { status: "team_member" }; 
    }
    return null;
};

// Check if the user has already posted an idea
const checkUserHasPostedIdea = async (ctx: any, userId: string) => {
    const userIdea = await ctx.db
    .select({ count: sql`COUNT(*)`.as("count") })
    .from(ideaMembers)
    .where(sql`${ideaMembers.user_id} = ${userId} AND ${ideaMembers.role} = 'Admin'`)
    .execute();

    if ( (userIdea[0] as { count: number }).count > 0) {
        return { status: "idea_owner" }; 
    }
    return null;
};


// Check if the user's major is in the capstone program
const checkUserEligibility = async (ctx: any, userId: string) => {
    const user = await ctx.db
        .select({ major: users.major })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1)

        // this line is referencing the object containing the list of majors that are in the capstone program
        .execute() as { major: keyof typeof CAPSTONE_DEPARTMENTS }[]; 

    if (!CAPSTONE_DEPARTMENTS[user[0].major]) {
        return { status: "not_in_capstone_program" };
    }

    return { status: "valid_user", major: user[0].major};
};


// Helper method to check team composition constraints
const checkTeamComposition = async (ctx: any, ideaId: string, userMajor: string) => {
    const teamMembers = await ctx.db
        .select({ major: majors.name })
        .from(ideaMembers)
        .innerJoin(users, eq(users.id, ideaMembers.user_id))
        .innerJoin(majors, eq(users.major, majors.name))
        .innerJoin(departments, eq(majors.departmentId, departments.id))
        .where(eq(ideaMembers.idea_id, ideaId))
        .execute();
    
    if (teamMembers.length >= 6) {
        return { status: "team_full" };
    }
    
    // const departmentCounts: Record<string, number> = {};
    // teamMembers.forEach((member: { major: string }) => {
    //     departmentCounts[member.major] = (departmentCounts[member.major] || 0) + 1;
    // });
    const departmentCounts: Record<string, number> = {};

    teamMembers.forEach((member: { major: string }) => {
        const departmentKey = DEPARTMENT_GROUPS[member.major] || member.major;
        departmentCounts[departmentKey] = (departmentCounts[departmentKey] || 0) + 1;
    });
    
    const userDepartmentKey = DEPARTMENT_GROUPS[userMajor] || userMajor;
    if ((departmentCounts[userDepartmentKey] || 0) >= 2) {
        return { status: `department_limit_reached` };
    }
    
    const uniqueDepartments: Set<string> = new Set(Object.keys(departmentCounts));
    uniqueDepartments.add(userDepartmentKey);
    
    if (uniqueDepartments.size < 3) {
        return { status: "insufficient_departments" };
    }

    return { status: "valid_request" };
};

// Helper method to check if a user has already requested to join a specific team
const checkExistingRequest = async (ctx: any, userId: string, ideaId: string) => {
    const existingRequest = await ctx.db
        .select({ count: sql`COUNT(*)`.as("count") })
        .from(capstoneMembershipRequest)
        .where(sql`${capstoneMembershipRequest.user_id} = ${userId} AND ${capstoneMembershipRequest.capstone_id} = ${ideaId}`)
        .execute();

    return (existingRequest[0] as { count: number }).count > 0 ? { status: "already_requested" } : null;
};

// Adds a user to an idea with the specified role in the {idea_members} table
async function addUserToIdea(ctx: any, ideaId: string, userId: string, role: "Admin" | "Participant") {
    await ctx.db
    .insert(ideaMembers)
    .values({
        idea_id: ideaId,
        user_id: userId,
        role: role,
    })
    .execute();
};
