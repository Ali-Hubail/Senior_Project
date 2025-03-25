import { TRPCRouterRecord } from '@trpc/server';
import { protectedProcedure } from '../trpc';
import { z } from 'zod';
import { sql, asc, desc, eq,ne, and, isNull, isNotNull, inArray, or, ilike } from 'drizzle-orm';
import { ideas, ideaMembers, ideaRequests, capstoneMembershipRequest, users, majors, departments } from '../../../db/src/schema'; // Import the ideas schema
import { notEqual } from 'assert';

//* validation schemas

// new idea schema
const ideaSchema = z.object({
    title: z.string().min(5).max(100, 'Title must not exceed 100 characters'),
    description: z.string().min(25, 'Description must be at least 25 characters long'),

    //TODO: Add image URL validation once the upload service is available
    // image: z.string().url().optional(),
    
    creatorId: z.string(),
});

const getAllIdeasInputSchema = z.object({
    search: z.object({
        title: z.string().min(2).max(255)
    }).optional(),
    sort: z.object({
        field: z.enum(['title', 'created_at', 'seats']).default('title'),
        order: z.enum(['asc', 'desc']).default('asc')
    }).optional(),
    filter: z.object({
        seats: z.object({
            min: z.number().min(0).optional(),
            max: z.number().max(6).optional()
        }).optional(),
        canJoin: z.boolean().optional()
    }).optional(),
    onlyWithAvailableSeats: z.boolean().optional() // Legacy parameter for backward compatibility
});

const getAllStudentsInputSchema = z.object({
    search: z.string().min(2).max(50).optional(), // Search term for name or email
    sort: z.object({
        field: z.enum(['name', 'major']).default('name'),
        order: z.enum(['asc', 'desc']).default('asc')
    }).optional(),
    filter: z.object({
        major: z.union([
            z.string(), // Single major as string
            z.array(z.string()) // Multiple majors as array
        ]).optional()
    }).optional()
});

// * Constants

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


// * Types

// User status types
type UserStatus = 
    | { status: "incomplete_profile" }
    | { status: "not_in_capstone_program" }
    | { status: "team_member" }
    | { status: "idea_owner" }
    | { status: "new_user" }
    | { status: "valid_user", major: string }
    | { status: "error", message: string };

// Team request status types
type TeamRequestStatus = 
    | { status: "team_full" }
    | { status: "department_limit_reached" }
    | { status: "valid_request" }
    | { status: "already_requested" }
    | { status: "already_invited" };



// * Router

export const capstoneRouter = {

    // * GET endpoints

getAllIdeas: protectedProcedure
    .input(getAllIdeasInputSchema)
    .mutation(async ({ ctx, input }) => {
    const userId = ctx.session?.user?.id;
    
    // Base query to get ideas with seat counts
    const query = ctx.db
        .select({
        id: ideas.id,
        title: ideas.title,
        description: ideas.description,
        // creatorId: ideas.creatorId,
        //   image: ideas.image,
        created_at: ideas.created_at,
        number_of_students: sql`COUNT(${ideaMembers.user_id})`.as("number_of_students"),
        })
        .from(ideas)
        .leftJoin(ideaMembers, sql`${ideas.id} = ${ideaMembers.idea_id}`)
        .groupBy(ideas.id);

        // Apply search filter (if provided)
        if (input?.search?.title) {
            query.where(sql`${ideas.title} ILIKE ${`%${input.search.title}%`}`);
        }
    
    // Apply sorting logic
    if (input?.sort) {
        const { field, order } = input.sort;
        
        if (field === 'title') {
        order === 'asc' 
            ? query.orderBy(asc(ideas.title))
            : query.orderBy(desc(ideas.title));
        } 
        else if (field === 'created_at') {
        order === 'asc'
            ? query.orderBy(asc(ideas.created_at))
            : query.orderBy(desc(ideas.created_at));
        }
        else if (field === 'seats') {
        // Sort by available seats (6 - number_of_students)
        order === 'asc'
            ? query.orderBy(asc(sql`(COUNT(${ideaMembers.user_id}))`))
            : query.orderBy(desc(sql`(COUNT(${ideaMembers.user_id}))`));
        }
    } else {
        // Default sorting by title ascending for backward compatibility
        query.orderBy(asc(ideas.title));
    }
    
    // Apply filter for seats range (if provided)
    if (input?.filter?.seats) {
        const { min, max } = input.filter.seats;
        
        if (min !== undefined && max !== undefined) {
        query.having(sql`COUNT(${ideaMembers.user_id}) BETWEEN ${min} AND ${max}`);
        }
        else if (min !== undefined) {
        query.having(sql`COUNT(${ideaMembers.user_id}) >= ${min}`);
        }
        
        else if (max !== undefined) {
        query.having(sql`COUNT(${ideaMembers.user_id}) <= ${max}`);
        }
    }
    
    // Apply filter for available seats (backward compatibility)
    if (input?.onlyWithAvailableSeats === true) {
        query.having(sql`COUNT(${ideaMembers.user_id}) < 6`);
    }
    
    // Execute the query to get all ideas
    let allIdeas = await query.execute();
    
    // Post-query filtering for canJoin if requested and userId is available
    if (input?.filter?.canJoin === true && userId) {
        // First get all ideas
        const filteredIdeas = [];
        
        for (const idea of allIdeas) {
        // Check if user has completed their profile
        const profileStatus = await userStatusHelpers.checkUserHasMajor(ctx, userId);
        if (profileStatus) return profileStatus;

        const eligibilityStatus = await userStatusHelpers.checkUserEligibility(ctx, userId);
        if (eligibilityStatus.status !== "valid_user") return eligibilityStatus;

        const ideaStatus = await userStatusHelpers.checkUserHasPostedIdea(ctx, userId);
        if (ideaStatus) return ideaStatus;

        const teamStatus = await userStatusHelpers.checkUserIsNotInAnotherTeam(ctx, userId);
        if (teamStatus) return teamStatus;

        const teamCheck = await teamHelpers.checkTeamComposition(ctx, idea.id, eligibilityStatus.major!);
        if (teamCheck.status !== "valid_request") continue;
        
        // If all checks pass, this idea can be joined by the user
        filteredIdeas.push(idea);
        }
    
        return filteredIdeas;
    }
    
    return allIdeas;
    }),

    // get specific detail of an idea by its id
    getIdeaById: protectedProcedure
    .input((z.string().uuid() ))
    .query(async ({ ctx, input }) => { //expecting 'id' as input from the user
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

        // TODO: this api should return the Profile image of each member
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
            const profileStatus = await userStatusHelpers.checkUserHasMajor(ctx, input);
            if (profileStatus) return profileStatus;

            const eligibilityStatus = await userStatusHelpers.checkUserEligibility(ctx, input);
            if (eligibilityStatus.status !== "valid_user") return eligibilityStatus;

            const teamStatus = await userStatusHelpers.checkUserIsNotInAnotherTeam(ctx, input);
            if (teamStatus) return teamStatus;

            const ideaStatus = await userStatusHelpers.checkUserHasPostedIdea(ctx, input);
            if (ideaStatus) return ideaStatus;

            return { status: "new_user" }; 

        } catch (error: any) {
            return { status: "error", message: "An unexpected error occurred." }; 
        }
    }),

    getOwnerIdea: protectedProcedure
    .input(z.string())
    .query(async ({ ctx, input }) => { // the input is the user id
        
        // ! retrieving the id from the session is better, make sure replace the id taken from the input
        // const userId = ctx.session.user.id;
        
        const ownerIdea = await ctx.db
            .select({
                id: ideas.id,
                title: ideas.title,
                description: ideas.description,
            })
            .from(ideas)
            .where(eq(ideas.creatorId, input));

        if (!ownerIdea || ownerIdea.length === 0) {
            throw new Error('No idea found');
        }

        return ownerIdea[0];
    
    }),

    getIdeaByUserId: protectedProcedure
    .input(z.string())
    .query(async ({ ctx, input }) => {
        // Find any idea that the user is associated with (as Admin or Participant)
        const userIdea = await ctx.db
        .select({
            id: ideas.id,
            title: ideas.title,
            description: ideas.description,
        })
        .from(ideaMembers)
        .innerJoin(
            ideas,
            eq(ideaMembers.idea_id, ideas.id)
        )
        .where(eq(ideaMembers.user_id, input))
        .limit(1)
        .execute();

        if (!userIdea || userIdea.length === 0) {
        return { 
            status: "no_idea_found",
            message: "This user isn't associated with any capstone ideas" 
        };
        }

        return userIdea[0];
    }),

    getMembershipRequests: protectedProcedure
    .input(z.string())
    .query(async ({ ctx, input }) => { // the input is the idea id
        

        // First get all pending membership requests
        const pendingRequests = await ctx.db
        .select({
            // TODO: update the returned fields to include the profile image, biography, etc. once the profile table has been created
            id: users.id,
            name: users.name,
            major: users.major,
            email: users.email,
            requested_at: capstoneMembershipRequest.requested_at,
        })
        .from(capstoneMembershipRequest)
        .where(eq(capstoneMembershipRequest.capstone_id, input))
        .innerJoin(
            users,
            and(
                eq(capstoneMembershipRequest.status, "pending"),
                eq(capstoneMembershipRequest.user_id, users.id)
                
                // TODO: should also check if the user has been confirmed to join another team. meaning that you should also check records for other ideas

                /* 
                could also add a condition get the requests made during the span of a week or so
                uncomment and modify the below line of code as required 
                 */
                // sql`DATE_PART('day', NOW() - ${capstoneMembershipRequest.requested_at}) < 7`
            )
        )
        .execute();
        
        // Filter out users who are already in another team
        const membershipRequests = [];
        for (const request of pendingRequests) {
            const teamStatus = await userStatusHelpers.checkUserIsNotInAnotherTeam(ctx, request.id);
            if (!teamStatus) { // If null, user is not in another team
                membershipRequests.push(request);
            }
        }

        return membershipRequests;
    }), 

    getAllStudents: protectedProcedure
    .input(getAllStudentsInputSchema)
    .mutation(async ({ ctx, input }) => {
        const allowedMajors = Object.keys(CAPSTONE_DEPARTMENTS); // Extract allowed department codes
        const userId = ctx.session.user.id;

        // TODO: if the user is {idea_owner} return only those that can be invited to join the user's idea
        // TODO: might need to include some for the fields returned by the searchStudent endpoint (e.g., role, email, etc.)

        // Base query with all conditions, without the major filter yet
        const conditions = [
            isNull(ideaMembers.user_id), // Ensure the student is not in the ideaMembers table
            isNotNull(users.major), // Ensure major is not NULL in the users table
            inArray(users.major, allowedMajors), // Ensure major is one of the CAPSTONE_DEPARTMENTS keys
            ne(users.id, userId) // Don't include the current user
        ];
        
        // Add major filter to conditions if provided
        if (input?.filter?.major) {
            if (Array.isArray(input.filter.major)) {
            // If multiple majors provided, use inArray
            if (input.filter.major.length > 0) {
                conditions.push(inArray(users.major, input.filter.major));
            }
            } else {
            // Single major as string
            conditions.push(eq(users.major, input.filter.major));
            }
        }

        // Apply search condition if provided
        if (input?.search) {
            const searchTerm = `%${input.search}%`;
            conditions.push(sql`${users.name} ILIKE ${searchTerm} OR ${users.email} ILIKE ${searchTerm}`);
        }
        
        const query = ctx.db
            .select({
            id: users.id,
            name: users.name,
            major: users.major,
            // TODO: the biography, profile image, email, should be returned once the profile table has been created
            })
            .from(users)
            .leftJoin(ideaMembers, eq(users.id, ideaMembers.user_id)) 
            .where(and(...conditions));
        
        // Apply sorting logic
        if (input?.sort) {
            const { field, order } = input.sort;
            
            if (field === 'name') {
            order === 'asc' 
                ? query.orderBy(asc(users.name))
                : query.orderBy(desc(users.name));
            } 
            else if (field === 'major') {
            order === 'asc'
                ? query.orderBy(asc(users.major))
                : query.orderBy(desc(users.major));
            }
        } else {
            // Default sorting by name ascending
            query.orderBy(asc(users.name));
        }
        
        const students = await query.execute();
        return students;
        }),

    searchStudents: protectedProcedure
    .input(z.object({ searchTerm: z.string().min(2).max(50) })) // Validate input with minimum 2 characters and maximum 50 characters
    .query(async ({ ctx, input }) => {
        const allowedMajors = Object.keys(CAPSTONE_DEPARTMENTS); // Extract allowed department codes

        const students = await ctx.db
        .select({
            id: users.id,
            name: users.name,
            email: users.email,
            major: users.major,
            ideaMemberId: ideaMembers.user_id, // Checking if they are in ideaMembers
            role: ideaMembers.role, // To determine if they are an idea owner
        })
        .from(users)
        .leftJoin(ideaMembers, eq(users.id, ideaMembers.user_id)) // Join with ideaMembers to check team membership
        .where(
            and(
                or(
                    ilike(users.name, `%${input.searchTerm}%`), // Case-insensitive search by name
                    ilike(users.email, `%${input.searchTerm}%`) // Case-insensitive search by email
                    // TODO: search only student in the capstone program
                ),
                and(// Filter by allowed majors
                    inArray(users.major, allowedMajors),
                    isNotNull(users.major)) 
            )
        )
        .execute();

        // Process results to determine the status
        return students.map(student => {
            let status: UserStatus;

            if (!student.major) {
                status = { status: "incomplete_profile" };
            } else if (!allowedMajors.includes(student.major)) {
                status = { status: "not_in_capstone_program" };
            } else if (!student.ideaMemberId) {
                status = { status: "new_user" };
            } else if (student.role === "Admin") {
                status = { status: "idea_owner" };
            } else {
                status = { status: "team_member" };
            }

            return {
                id: student.id,
                name: student.name,
                email: student.email,
                major: student.major,
                status: status.status, // Fix assignment to status
            };
        });
    }),

    getInvitations: protectedProcedure
    .input(z.string())
    .query(async ({ ctx, input }) => { // the input is the user id

        const invitations = await ctx.db
        .select({
            id: ideas.id,
            title: ideas.title,
            // TODO: return the image of the idea once the upload service is available
            requested_at: ideaRequests.requested_at,
        })
        .from(ideaRequests)
        .where(
        and(
            eq(ideaRequests.user_id, input),
            eq(ideaRequests.status, "pending")
            )   
        )
        .innerJoin(
            ideas,
            eq(ideaRequests.idea_id, ideas.id)
        )
        .execute();

    return invitations;
}),

    getCapstoneMajors: protectedProcedure
    .query(async ({ ctx }) => {
        return Object.keys(CAPSTONE_DEPARTMENTS).sort();
    }),

    getOwnerInvitations: protectedProcedure
    .input(z.string()) // this is the id of the idea
    .query(async ({ ctx, input }) => {

        const ideaId = input;

        const invitations = await ctx.db
            .select({
                id: users.id,
                name: users.name,
                major: users.major,
                requested_at: ideaRequests.requested_at,
                status: ideaRequests.status,
            })
            .from(ideaRequests)
            .where(
                and(
                    eq(ideaRequests.idea_id, ideaId),
                    
                    // Uncomment to exclude canceled invitations & removed members
                    // ne(ideaRequests.status, 'canceled'),
                    // ne(ideaRequests.status, 'removed')

                )
            )
            .innerJoin(
                users,
                eq(ideaRequests.user_id, users.id)
            )
            .orderBy(ideaRequests.status) // ordering by status
            .execute();

        return invitations;
    }),

    
    // * POST endpoints


    postIdea: protectedProcedure
    .input(z.object({ idea: ideaSchema }))
    .mutation(async ({ ctx, input }) => {

        // ! retrieving the id from the session is better, make sure replace the id taken from the input
        // ! The userId from the input is used now since it makes testing easier
        
        // const userId = ctx.session.user.id;
        const userId = input.idea.creatorId;

        // Run the prerequisite checks
        const profileStatus = await userStatusHelpers.checkUserHasMajor(ctx, userId);
        if (profileStatus) return profileStatus;

        const eligibilityStatus = await userStatusHelpers.checkUserEligibility(ctx, userId);
        if (eligibilityStatus.status !== "valid_user") return eligibilityStatus;

        const ideaStatus = await userStatusHelpers.checkUserHasPostedIdea(ctx, userId);
        if (ideaStatus) return ideaStatus;

        const teamStatus = await userStatusHelpers.checkUserIsNotInAnotherTeam(ctx, userId);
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
        await teamHelpers.addUserToIdea(ctx, newIdea.id, userId, "Admin");

        return {
            status: "success",
            message: "Idea created successfully!",
            ideaId: newIdea.id }; 
    }),

    requestToJoinTeam: protectedProcedure
    .input(z.object({ideaId: z.string(), userId: z.string()}))
    .mutation(async ({ ctx, input }) => {

        // ! retrieving the id from the session is better, make sure replace the id taken from the input
        // const userId = ctx.session.user.id;

        // Run the prerequisite checks
        const profileStatus = await userStatusHelpers.checkUserHasMajor(ctx, input.userId);
        if (profileStatus) return profileStatus;

        const eligibilityStatus = await userStatusHelpers.checkUserEligibility(ctx, input.userId);
        if (eligibilityStatus.status !== "valid_user") return eligibilityStatus;

        const ideaStatus = await userStatusHelpers.checkUserHasPostedIdea(ctx, input.userId);
        if (ideaStatus) return ideaStatus;

        const teamStatus = await userStatusHelpers.checkUserIsNotInAnotherTeam(ctx, input.userId);
        if (teamStatus) return teamStatus;

        const teamCheck = await teamHelpers.checkTeamComposition(ctx, input.ideaId, eligibilityStatus.major!);
        if (teamCheck.status !== "valid_request") return teamCheck;

        const existingRequestStatus = await teamHelpers.checkExistingRequest(ctx, input.userId, input.ideaId);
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

    inviteStudent: protectedProcedure
    .input(z.object({ideaId: z.string(), userId: z.string()}))
    .mutation(async ({ ctx, input }) => {


        // Run the prerequisite checks
        const profileStatus = await userStatusHelpers.checkUserHasMajor(ctx, input.userId);
        if (profileStatus) return profileStatus;

        const eligibilityStatus = await userStatusHelpers.checkUserEligibility(ctx, input.userId);
        if (eligibilityStatus.status !== "valid_user") return eligibilityStatus;

        const ideaStatus = await userStatusHelpers.checkUserHasPostedIdea(ctx, input.userId);
        if (ideaStatus) return ideaStatus;

        const teamStatus = await userStatusHelpers.checkUserIsNotInAnotherTeam(ctx, input.userId);
        if (teamStatus) return teamStatus;

        const teamCheck = await teamHelpers.checkTeamComposition(ctx, input.ideaId, eligibilityStatus.major!);
        if (teamCheck.status !== "valid_request") return teamCheck;

        const existingRequestStatus = await teamHelpers.checkExistingInvitation(ctx, input.userId, input.ideaId);
        if (existingRequestStatus) return existingRequestStatus;

        // Insert request into the database
        await ctx.db.insert(ideaRequests).values({
            user_id: input.userId,
            idea_id: input.ideaId,
            status: "pending",
            // requested_at: new Date(),
        }).execute();

        return { status: "request_successful" };
    }),


    // * PUT endpoints


    rejectRequest: protectedProcedure
    .input(z.object({userId: z.string() , capstoneId: z.string() }))
    .mutation(async ({ ctx, input }) => {
        
        const requestStatus = await ctx.db
        .update(capstoneMembershipRequest).set({ status: "rejected" })
        .where(
            and(
                eq(capstoneMembershipRequest.user_id, input.userId),
                eq(capstoneMembershipRequest.capstone_id, input.capstoneId),
                eq(capstoneMembershipRequest.status, "pending")
            )
        ).execute();
        
        const rowsAffected = requestStatus.count || 0;
        
        if (rowsAffected === 0) {
            return { status: "error", message: "Request not found or already processed" };
        }

        return { status: "success", message: "Request rejected successfully" };
    }),

    approveRequest: protectedProcedure
    .input(z.object({userId: z.string() , capstoneId: z.string() }))
    .mutation(async ({ ctx, input }) => {
        try{
                const request = await ctx.db
                .select()
                .from(capstoneMembershipRequest)
                .where(
                    and(
                        eq(capstoneMembershipRequest.user_id, input.userId),
                        eq(capstoneMembershipRequest.capstone_id, input.capstoneId),
                        eq(capstoneMembershipRequest.status, "pending")
                    )
                ).execute();

                if(!request || request.length === 0){
                    return { status: "error", message: "Request not found or already processed" };
                }

            // Run the prerequisite checks
            const profileStatus = await userStatusHelpers.checkUserHasMajor(ctx, input.userId);
            if (profileStatus) return profileStatus;

            const eligibilityStatus = await userStatusHelpers.checkUserEligibility(ctx, input.userId);
            if (eligibilityStatus.status !== "valid_user") return eligibilityStatus;

            const ideaStatus = await userStatusHelpers.checkUserHasPostedIdea(ctx, input.userId);
            if (ideaStatus) return ideaStatus;

            const teamStatus = await userStatusHelpers.checkUserIsNotInAnotherTeam(ctx, input.userId);
            if (teamStatus) return teamStatus;

            const teamCheck = await teamHelpers.checkTeamComposition(ctx, input.capstoneId, eligibilityStatus.major!);
            if (teamCheck.status !== "valid_request") return teamCheck;


            // Begin a transaction to ensure all operations succeed or fail together
            return await ctx.db.transaction(async (tx)=> {

                // 1. Add the user to the team as a participant
                await teamHelpers.addUserToIdea({...ctx, db:tx}, input.capstoneId, input.userId, "Participant");

                // 2. Update the request status to "approved"
                await tx
                .update(capstoneMembershipRequest).set({ status: "approved" })
                .where(
                    and(
                        eq(capstoneMembershipRequest.user_id, input.userId),
                        eq(capstoneMembershipRequest.capstone_id, input.capstoneId),
                        eq(capstoneMembershipRequest.status, "pending")
                    )
                )
                /* TODO: might need to delete the memberships requests after the user has been approved to join a team.
                this is so that when the approved student leaves their current team, the old membership requests made don't appear
                to the idea owners of other teams
                */
                .execute();

                return { status: "success", message: "Request approved successfully. New member added to the team" };
            });


        }
        catch(error) {
            return { status: "error", message: "An error occurred during the approval process." };
        }
    }),

    modifyIdea: protectedProcedure
    .input(
        z.object({ 
                ideaId: z.string(),
                title: z.string().min(5, "Title must be at least 5 characters").max(100, "Title must be at most 100 characters"),
                description: z.string().min(25, "Description must be at least 25 characters"),
                })
        )
    .mutation(async ({ ctx, input }) => {


        const updatedIdea = await ctx.db
            .update(ideas)
            .set({
                title: input.title,
                description: input.description,
                // TODO: Add image URL update once the upload service is available
            })
            .where(eq(ideas.id, input.ideaId))
            .execute();


        if (updatedIdea.count === 0) {
            return { status: "error", message: "Something went wrong." };
        }

        return { status: "success", message: "Idea updated successfully." };
    }),

    rejectInvitation: protectedProcedure
    .input(z.object({userId: z.string(), ideaId: z.string()}))
    .mutation(async ({ ctx, input }) => {

        // ! retrieving the id from the session is better, make sure replace the id taken from the input
        // const userId = ctx.session.user.id;

        const invitationStatus = await ctx.db
        .update(ideaRequests).set({ status: "rejected" })
        .where(
            and(
                eq(ideaRequests.user_id, input.userId),
                eq(ideaRequests.idea_id, input.ideaId),
                eq(ideaRequests.status, "pending")
            )
        ).execute();
        
        const rowsAffected = invitationStatus.count || 0;
        
        if (rowsAffected === 0) {
            return { status: "error", message: "Invitation not found or already processed" };
        }

        return { status: "success", message: "Invitation rejected successfully" };

    }),

    approveInvitation: protectedProcedure
    .input(z.object({userId: z.string(), ideaId: z.string()}))
    .mutation(async ({ ctx, input }) => {
        try{

            // ! retrieving the id from the session is better, make sure replace the id taken from the input
            // const userId = ctx.session.user.id;

            // Run the prerequisite checks
            const profileStatus = await userStatusHelpers.checkUserHasMajor(ctx, input.userId);
            if (profileStatus) return profileStatus;

            const eligibilityStatus = await userStatusHelpers.checkUserEligibility(ctx, input.userId);
            if (eligibilityStatus.status !== "valid_user") return eligibilityStatus;

            const ideaStatus = await userStatusHelpers.checkUserHasPostedIdea(ctx, input.userId);
            if (ideaStatus) return ideaStatus;

            const teamStatus = await userStatusHelpers.checkUserIsNotInAnotherTeam(ctx, input.userId);
            if (teamStatus) return teamStatus;

            const teamCheck = await teamHelpers.checkTeamComposition(ctx, input.ideaId, eligibilityStatus.major!);
            if (teamCheck.status !== "valid_request") return teamCheck;


            // Begin a transaction to ensure all operations succeed or fail together
            return await ctx.db.transaction(async (tx)=> {

                // 1. Add the user to the team as a participant
                await teamHelpers.addUserToIdea({...ctx, db:tx}, input.ideaId, input.userId, "Participant");

                // 2. Update the request status to "approved"
                await tx
                .update(ideaRequests).set({ status: "approved" })
                .where(
                    and(
                        eq(ideaRequests.user_id, input.userId),
                        eq(ideaRequests.idea_id, input.ideaId),
                        eq(ideaRequests.status, "pending")
                    )
                )
                .execute();

                return { status: "success", message: "Invitation approved successfully. You have been added to the team" };
            });
    }
        catch(error) {
            return { status: "error", message: "An error occurred during the approval process." };
        }
    }),

    exitTeam: protectedProcedure
    .input(z.object({
        userId: z.string(),
        newAdminId: z.string().optional(),
        isAdmin: z.boolean(),
        ideaId: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
        try {
            return await ctx.db.transaction(async (tx) => {
                const { userId, ideaId, isAdmin, newAdminId } = input;

                // Remove user from the team with appropriate role
                const role = isAdmin ? "Admin" : "Participant";
                await teamHelpers.removeUserFromIdea({ ...ctx, db: tx }, ideaId, userId, role);

                // Remove any existing membership requests related to the user
                await Promise.all([
                    tx.update(capstoneMembershipRequest)
                        .set({ status: "removed" })
                        .where(and(
                            eq(capstoneMembershipRequest.user_id, userId),
                            eq(capstoneMembershipRequest.capstone_id, ideaId),
                            eq(capstoneMembershipRequest.status, "approved")
                        ))
                        .execute(),

                    tx.update(ideaRequests)
                        .set({ status: "removed" })
                        .where(and(
                            eq(ideaRequests.user_id, userId),
                            eq(ideaRequests.idea_id, ideaId),
                            eq(ideaRequests.status, "approved")
                        ))
                        .execute(),
                ]);

                // Transfer admin role if applicable
                if (isAdmin && newAdminId) {
                    await teamHelpers.transferAdminRole({ ...ctx, db: tx }, ideaId, userId, newAdminId);
                }

                return { status: "success", message: "Member removed successfully." };
            });

        } catch (error) {
            console.error("Exit team error:", error);
            return { status: "error", message: "An error occurred during the exit process." };
        }
    }),

    cancelInvitation: protectedProcedure
    .input(z.object({userId: z.string(), ideaId: z.string()}))
    .mutation(async ({ ctx, input }) => {

        const canceledInvitation = await ctx.db
        .update(ideaRequests)
        .set({ status: "canceled" })
        .where(
            and(
                eq(ideaRequests.user_id, input.userId),
                eq(ideaRequests.idea_id, input.ideaId),
                eq(ideaRequests.status, "pending")
            )
        ).execute();


        if (canceledInvitation.count === 0) {
            return { status: "error", message: "Something went wrong." };
        }

        return { status: "success", message: "Invitation canceled successfully." };
    }),


    //  * DELETE endpoints


    removeMember: protectedProcedure
    .input(z.object({userId: z.string(), capstoneId: z.string()}))
    .mutation(async ({ ctx, input }) => {
        try{
            const request = await ctx.db
            .select()
            .from(capstoneMembershipRequest)
            .where(
                and(
                    eq(capstoneMembershipRequest.user_id, input.userId),
                    eq(capstoneMembershipRequest.capstone_id, input.capstoneId),
                    eq(capstoneMembershipRequest.status, "approved")
                )
            ).execute();

            if(!request || request.length === 0){
                return { status: "error", message: "Member was not found or already removed" };
            }


        // Begin a transaction to ensure all operations succeed or fail together
        return await ctx.db.transaction(async (tx)=> {

            // 1. Remove the user from the team
            await teamHelpers.removeUserFromIdea({...ctx, db:tx}, input.capstoneId, input.userId, "Participant");

            // 2. Update the request status to "removed"
            await tx
            .update(capstoneMembershipRequest).set({ status: "removed" })
            .where(
                and(
                    eq(capstoneMembershipRequest.user_id, input.userId),
                    eq(capstoneMembershipRequest.capstone_id, input.capstoneId),
                    eq(capstoneMembershipRequest.status, "approved")
                )
            )
            // TODO: 3. update to the request status to "removed" in the {idea_request} table
            // 3.update the invitation status to "removed" in the {idea_request} table
            await tx
            .update(ideaRequests).set({ status: "removed" })
            .where(
                and(
                    eq(ideaRequests.user_id, input.userId),
                    eq(ideaRequests.idea_id, input.capstoneId),
                    eq(ideaRequests.status, "approved")
                )
            )  

            .execute();

            return { status: "success", message: "Member removed successfully." };
        });


    }
    catch(error) {
        return { status: "error", message: "An error occurred during the removal process." };
    }
    }),

    deleteIdea: protectedProcedure
    .input(z.object({ capstoneId: z.string(), userId: z.string()}))
    .mutation(async ({ ctx, input }) => {
        try{
            const request = await ctx.db
            .select()
            .from(ideas)
            .where(
                and(
                    eq(ideas.creatorId, input.userId),
                    eq(ideas.id, input.capstoneId)
                )
            ).execute();

            if(!request || request.length === 0){
                return { status: "error", message: "Idea was not found or already removed" };
            }

            return await ctx.db.transaction(async (tx)=> {

                // 1. Remove the user from the team
                await teamHelpers.removeUserFromIdea({...ctx, db:tx}, input.capstoneId, input.userId, "Admin");
    
                // 2. Delete the idea form the "Ideas" table
                await tx
                .delete(ideas)
                .where(
                    and(
                        eq(ideas.creatorId, input.userId),
                        eq(ideas.id, input.capstoneId)
                    )
                )
                .execute();

                // 3. Delete memberships requests associated with the idea
                await tx
                .delete(capstoneMembershipRequest)
                .where(eq(capstoneMembershipRequest.capstone_id, input.capstoneId))
                .execute();

                // 4. Delete idea requests associated with the idea
                await tx
                .delete(ideaRequests)
                .where(eq(ideaRequests.idea_id, input.capstoneId))
                .execute();
    
                return { status: "success", message: "Idea deleted successfully." };
            });

        }
        catch(error) {
            return { status: "error", message: "An error occurred during the deletion process." };
        }

        }),

} satisfies TRPCRouterRecord;




    // * Helper Methods

const userStatusHelpers = {
    // Checks if a user has completed their profile by selecting a major
    async checkUserHasMajor(ctx: any, userId: string): Promise<UserStatus  | null> {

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
    },

    // Checks if a user is already in another team as a participant
    async checkUserIsNotInAnotherTeam(ctx: any, userId: string): Promise< UserStatus | null> {
        const memberCheck = await ctx.db
            .select({ count: sql`COUNT(*)`.as("count") })
            .from(ideaMembers)
            .where(sql`${ideaMembers.user_id} = ${userId} AND ${ideaMembers.role} = 'Participant'`)
            .execute();
    
        if ((memberCheck[0] as { count: number }).count > 0) {
            return { status: "team_member" }; 
        }
        return null;
    },

    // Check if the user has already posted an idea
    async checkUserHasPostedIdea(ctx: any, userId: string): Promise<UserStatus | null> {
        const userIdea = await ctx.db
    .select({ count: sql`COUNT(*)`.as("count") })
    .from(ideaMembers)
    .where(sql`${ideaMembers.user_id} = ${userId} AND ${ideaMembers.role} = 'Admin'`)
    .execute();

    if ( (userIdea[0] as { count: number }).count > 0) {
        return { status: "idea_owner" }; 
    }
    return null;
    },

    // Check if the user's major is in the capstone program
    async checkUserEligibility(ctx: any, userId: string): Promise<UserStatus> {
        
        const user = await ctx.db
            .select({ major: users.major })
            .from(users)
            .where(eq(users.id, userId))
            .limit(1)
            .execute() as { major: keyof typeof CAPSTONE_DEPARTMENTS }[];

        if (!CAPSTONE_DEPARTMENTS[user[0].major]) {
            return { status: "not_in_capstone_program" };
        }

        return { status: "valid_user", major: user[0].major };
    },

};

const teamHelpers = {
    // Check team composition constraints
    async checkTeamComposition(ctx: any, ideaId: string, userMajor: string): Promise<TeamRequestStatus> {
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
    
        const departmentCounts: Record<string, number> = {};

        teamMembers.forEach((member: { major: string }) => {
        const departmentKey = DEPARTMENT_GROUPS[member.major] || member.major;
        departmentCounts[departmentKey] = (departmentCounts[departmentKey] || 0) + 1;
        });
    
        const userDepartmentKey = DEPARTMENT_GROUPS[userMajor] || userMajor;
        if ((departmentCounts[userDepartmentKey] || 0) >= 2) {
        return { status: "department_limit_reached" };
        }
    
        return { status: "valid_request" };
    },

    // Check if a user has already requested to join a specific team
    async checkExistingRequest(ctx: any, userId: string, ideaId: string): Promise<TeamRequestStatus | null> {
        const existingRequest = await ctx.db
        .select({ count: sql`COUNT(*)`.as("count") })
        .from(capstoneMembershipRequest)
        .where(sql`${capstoneMembershipRequest.user_id} = ${userId} AND ${capstoneMembershipRequest.capstone_id} = ${ideaId} AND ${capstoneMembershipRequest.status} = 'pending'`)
        .execute();

    return (existingRequest[0] as { count: number }).count > 0 ? { status: "already_requested" } : null;
    },

        // Check if a user has already requested to join a specific team
        async checkExistingInvitation(ctx: any, userId: string, ideaId: string): Promise<TeamRequestStatus | null> {
            const existingRequest = await ctx.db
            .select({ count: sql`COUNT(*)`.as("count") })
            .from(ideaRequests)
            .where(sql`${ideaRequests.user_id} = ${userId} AND ${ideaRequests.idea_id} = ${ideaId} AND ${ideaRequests.status} = 'pending'`)
            .execute();
    
        return (existingRequest[0] as { count: number }).count > 0 ? { status: "already_invited" } : null;
        },

    // Adds a user to an idea with the specified role in the {idea_members} table
    async addUserToIdea(ctx: any, ideaId: string, userId: string, role: "Admin" | "Participant") {
        await ctx.db
        .insert(ideaMembers)
        .values({
            idea_id: ideaId,
            user_id: userId,
            role: role,
        })
        .execute();
    },

    // Removes a user from the {idea_members} table
    async removeUserFromIdea(ctx: any, ideaId: string, userId: string, role: "Admin" | "Participant") {
        await ctx.db
        .delete(ideaMembers)
        .where(
            and(
                eq(ideaMembers.idea_id, ideaId),
                eq(ideaMembers.user_id, userId),
                eq(ideaMembers.role, role)
            )
        )
        .execute();
    },

    async transferAdminRole(ctx: any, ideaId: string, oldAdminId: string, newAdminId: string) {
        await Promise.all([
            ctx.db.update(ideaMembers)
                .set({ role: "Admin" })
                .where(and(
                    eq(ideaMembers.idea_id, ideaId),
                    eq(ideaMembers.user_id, newAdminId),
                    eq(ideaMembers.role, "Participant")
                ))
                .execute(),
    
            ctx.db.update(ideas)
                .set({ creatorId: newAdminId })
                .where(and(
                    eq(ideas.id, ideaId),
                    eq(ideas.creatorId, oldAdminId)
                ))
                .execute(),
        ]);
    }
    
};
