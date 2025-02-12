import { TRPCRouterRecord } from '@trpc/server';
import { protectedProcedure } from '../trpc';
import { z } from 'zod';
import { sql, asc, eq } from 'drizzle-orm';
import { ideas, ideaMembers, ideaRequests, capstoneMembershipRequest, users } from '../../../db/src/schema'; // Import the ideas schema


// Zod schema for request validation
const ideaSchema = z.object({
    title: z.string().max(255, 'Title must not exceed 255 characters'),
    description: z.string().max(1024, 'Description must not exceed 1024 characters'),
    creatorId: z.number().int().positive('Creator ID must be a positive integer'),
});

type idea = z.infer<typeof ideaSchema>;


export const capstoneRouter = {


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

} satisfies TRPCRouterRecord;