import type { TRPCRouterRecord } from "@trpc/server";
import { protectedProcedure } from "../trpc";
import { sql, desc } from "drizzle-orm";
import { chirps, users, events, clubs, clubMembers } from '../../../db/src/schema';
import { z } from 'zod';


export const dashboardRouter = {
  getChirpsByDay: protectedProcedure.query(async ({ ctx }) => {
    const all = await ctx.db
      .select({
        date: chirps.created_at,
        chirps: sql<number>`cast(count(${chirps.id}) as int)`,
      })
      .from(chirps)
      .groupBy(chirps.created_at)
      .orderBy(desc(chirps.created_at));
    return all;
    }),

    getUsersCount: protectedProcedure
    .input(z.string()) // Accept clubId as input
    .query(async ({ ctx, input }) => {
    const count = await ctx.db
      .select({
      count: sql<number>`count(${users.id})`,
      lastWeekCount: sql<number>`count(CASE WHEN DATE(${users.createdAt}) >= DATE(NOW() - INTERVAL '7 days') THEN 1 END)`,
      })
      .from(users)
      .leftJoin(clubMembers, sql`${users.id} = ${clubMembers.userId}`) // Join with clubs table
      .leftJoin(clubs, sql`${clubs.id} = ${clubMembers.clubId}`) // Join with clubs table
      .where(sql`${clubs.id} = ${input}`); // Use clubId in the where condition

    return {
      count: count[0]?.count || 0,
      lastWeek: count[0]?.lastWeekCount || 0,
    };
    }),

    getEventsCount: protectedProcedure
    .input(z.string()) // Accept clubId as input
    .query(async ({ ctx, input }) => {
    const count = await ctx.db
      .select({
      count: sql<number>`count(${events.id})`,
      lastWeekCount: sql<number>`count(CASE WHEN DATE(${events.created_at}) >= DATE(NOW() - INTERVAL '7 days') THEN 1 END)`,
      })
      .from(clubs)
      .leftJoin(events, sql`${events.clubId} = ${clubs.id}`) // Join with clubs table
      .where(sql`${clubs.id} = ${input}`);

    return {
      count: count[0]?.count || 0,
      lastWeek: count[0]?.lastWeekCount || 0,
    };
    }),

    getLatestMembers: protectedProcedure
    .input(z.object({
    clubId: z.string(), // Accept clubId as input
    limit: z.number().optional().default(5), // Default to 5 if no limit is provided
    }))
    .mutation(async ({ ctx, input }) => {
    const members = await ctx.db
	.select({
		id: users.id,
		name: users.name,
		createdAt: users.createdAt,
		eventName: events.title,
		})
		.from(clubMembers)
      .leftJoin(users, sql`${users.id} = ${clubMembers.userId}`) // Join with users table
      .leftJoin(events, sql`${events.clubId} = ${clubMembers.clubId}`)
      .where(sql`${clubMembers.clubId} = ${input.clubId}`) // Use clubId in the where condition
      .orderBy(desc(users.createdAt))
      .limit(input.limit); // Default to 5 if no limit is provided
    
    return members;
  }),

} satisfies TRPCRouterRecord;
