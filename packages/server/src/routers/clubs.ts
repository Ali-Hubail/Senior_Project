import type { TRPCRouterRecord } from "@trpc/server";
import { protectedProcedure, publicProcedure } from "../trpc";
import { and, asc, eq, sql } from "drizzle-orm";
import {
  attendances,
  attendeeStatusEnum,
  clubMembers,
  clubs,
  events,
  membershipRequest,
  users,
} from "@repo/db/schema";
import { z } from "zod";
import { get } from "http";
import { getValues } from "../lib/utils";
const AttendeeStatus = {
  Accepted: "Accepted",
  Rejected: "Rejected",
  Pending: "Pending",
  Cancelled: "Cancelled",
} as const;
type AttendeeStatus = (typeof AttendeeStatus)[keyof typeof AttendeeStatus];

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
  joinEvent: protectedProcedure
    .input(z.object({ eventID: z.string() }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.session) {
        throw new Error("You must be logged in to join an event");
      }

      const insertedAttendance = await ctx.db
        .insert(attendances)
        .values({
          eventId: input.eventID,
          userId: ctx.session.user.id,
        })
        .onConflictDoNothing({
          target: [attendances.eventId, attendances.userId],
        })
        .returning();
      return insertedAttendance;
    }),
  updateStatus: protectedProcedure
    .input(
      z.object({
        eventID: z.string(),
        status: z.enum(getValues(AttendeeStatus)),
        userID: z.string(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.session) {
        throw new Error("You must be logged in to join an event");
      }
      const updatedAttendance = await ctx.db
        .update(attendances)
        .set({ status: input.status })
        .where(
          and(
            eq(attendances.eventId, input.eventID),
            eq(attendances.userId, input.userID),
          ),
        )
        .returning();
      return updatedAttendance;
    }),
  joinClub: protectedProcedure
    .input(z.object({ clubID: z.string() }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.session) {
        throw new Error("You must be logged in to join an event");
      }

      const inserteMembershipRequest = await ctx.db
        .insert(membershipRequest)
        .values({
          clubId: input.clubID,
          userId: ctx.session.user.id,
        })
        .onConflictDoNothing({
          target: [membershipRequest.clubId, membershipRequest.userId],
        })
        .returning();
      return inserteMembershipRequest;
    }),
  updateJoinClubStatus: protectedProcedure
    .input(
      z.object({
        clubID: z.string(),
        status: z.enum(getValues(AttendeeStatus)),
        userID: z.string(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.session) {
        throw new Error("You must be logged in to join an event");
      }
      const updatedAttendance = await ctx.db
        .update(membershipRequest)
        .set({ status: input.status })
        .where(
          and(
            eq(membershipRequest.clubId, input.clubID),
            eq(membershipRequest.userId, input.userID),
          ),
        )
        .returning();
      return updatedAttendance;
    }),
} satisfies TRPCRouterRecord;

// const eventRoute = new Hono().get("/all",(c)=>{
//   c.
// })
