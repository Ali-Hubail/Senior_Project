import type { TRPCRouterRecord } from "@trpc/server";
import { protectedProcedure, publicProcedure } from "../trpc";
import { asc, eq, sql } from "drizzle-orm";
import { clubMembers, clubs, events, users } from "@repo/db/schema";
import { z } from "zod";
import { count } from "console";

export const clubsRouter = {
  getAllEvents: publicProcedure.query(async ({ ctx }) => {
    const allEvents = await ctx.db
      .select()
      .from(events)
      .orderBy(asc(events.eventDate));
    return allEvents;
  }),

  // add new endpoints for the clubs sub-system down here
  getAllClubsInfo: publicProcedure.query(async ({ ctx }) => {
    const allClubs = await ctx.db
      .select({
        id: clubs.id,
        name: clubs.name,
        image: clubs.image,
        members: sql`count(${clubMembers.userId})`.mapWith(Number),
        gender: clubs.gender,
      })
      .from(clubs)
      .leftJoin(clubMembers, eq(clubs.id, clubMembers.clubId))
      .groupBy(clubs.id)
      .orderBy(asc(clubs.createdAt));
    return allClubs;
  }),
  // every club have club memebers linked by club id , club memeber is linked to the user table (name...etc)
  getClubInfo: publicProcedure
    .input(z.object({ clubID: z.string() }))
    .query(async ({ ctx, input }) => {
      const clubInfo = await ctx.db
        .select({
          clubName: clubs.name,
          membersCount: sql`count(${clubMembers.userId})`.mapWith(Number),
          gender: clubs.gender,
          image: clubs.image,
        })
        .from(clubs)
        .innerJoin(clubMembers, eq(clubs.id, clubMembers.clubId))
        .where(eq(clubs.id, input.clubID));
      return clubInfo;
    }),

  getClubDetails: publicProcedure
    .input(z.object({ clubID: z.string() }))
    .query(async ({ ctx, input }) => {
      const clubInfo = await ctx.db.query.clubs.findFirst({
        with: {
          clubMembers: { with: { users: true } },
          events: true,
        },
        where: eq(clubs.id, input.clubID),
      });
      return clubInfo;
    }),
} satisfies TRPCRouterRecord;

// const eventRoute = new Hono().get("/all",(c)=>{
//   c.
// })
