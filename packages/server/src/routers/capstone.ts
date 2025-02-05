import { TRPCRouterRecord } from '@trpc/server';
import { protectedProcedure } from '../trpc';
import { Hono } from 'hono';
import { z } from 'zod';
import { sql, asc } from 'drizzle-orm';
import { ideas, ideaMembers, ideaRequests, capstoneMembershipRequest } from '../../../db/src/schema'; // Import the ideas schema
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';


// Zod schema for request validation
const ideaSchema = z.object({
    title: z.string().max(255, 'Title must not exceed 255 characters'),
    description: z.string().max(1024, 'Description must not exceed 1024 characters'),
    creatorId: z.number().int().positive('Creator ID must be a positive integer'),
});

type idea = z.infer<typeof ideaSchema>;


export const capstoneRouter = {
    // get all ideas for the landing page cards
    getAllIdeas: protectedProcedure.query(async ({ ctx }) => {
        // Query to fetch ideas with member count
        const allIdeas = await ctx.db
            .select({
                id: ideas.id,
                title: ideas.title,
                description: ideas.description,
                number_of_students: sql`COUNT(${ideaMembers.user_id})`.as("number_of_students"),
            })
            .from(ideas)
            .leftJoin(ideaMembers, sql`${ideas.id} = ${ideaMembers.idea_id}`)
            .groupBy(ideas.id)
            .orderBy(asc(ideas.id));

        return allIdeas;
    }),


} satisfies TRPCRouterRecord;
