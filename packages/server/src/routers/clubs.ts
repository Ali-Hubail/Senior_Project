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

  joinClub: protectedProcedure
    .input(z.object({ clubID: z.string() }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.session) {
        throw new Error("You must be logged in to join a club");
      }

      const insertedMembershipRequest = await ctx.db
        .insert(membershipRequest)
        .values({
          clubId: input.clubID,
          userId: ctx.session.user.id,
        })
        .onConflictDoNothing({
          target: [membershipRequest.clubId, membershipRequest.userId],
        })
        .returning();

      // If no row was inserted, it means the user has already joined the club.
      if (insertedMembershipRequest.length === 0) {
        throw new Error("You have already request to joine this club.");
      }

      return { joined: true, membership: insertedMembershipRequest[0] };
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

    
    getMembershipRequests: protectedProcedure
    .input(z.string()) // clubId
    .query(async ({ ctx, input }) => {
      const membershipRequests = await ctx.db
        .select({
          userId: membershipRequest.userId,
          name: users.name,
          email: users.email,
          status: membershipRequest.status,
        })
        .from(membershipRequest)
        .innerJoin(users, eq(membershipRequest.userId, users.id))
        .where(
          and(
            eq(membershipRequest.clubId, input),
            eq(membershipRequest.status, AttendeeStatus.Pending),
          )
        );
      return membershipRequests;
    }),

    getClubMembers: protectedProcedure
    .input(z.string()) // clubId
    .query(async ({ ctx, input }) => {
      const members = await ctx.db
        .select({
          userId: clubMembers.userId,
          name: users.name,
          email: users.email,
          position: clubMembers.role,
        })
        .from(clubMembers)
        .innerJoin(users, eq(clubMembers.userId, users.id))
        .where(eq(clubMembers.clubId, input));
      return members;
    }),

    getMemberDetails: protectedProcedure
    .input(
      z.object({ 
        userId: z.string(),
        clubId: z.string() }))  
    .query(async ({ ctx, input }) => {
      const member = await ctx.db
        .select({
          userId: users.id,
          name: users.name,
          email: users.email,
          position: clubMembers.role,
        })
        .from(clubMembers)
        .innerJoin(users, eq(clubMembers.userId, users.id))
        .where(
          and(
            eq(clubMembers.clubId, input.clubId),
            eq(users.id, input.userId)
        ));
      return member;
    }),

  getClubPositions: protectedProcedure
    .query(async ({ ctx }) => {
      const positions = await ctx.db
        .selectDistinct({
          position: clubMembers.role,
        })
        .from(clubMembers);
      return positions;
    }),
    
    
    addClubMember: protectedProcedure
    .input(
      z.object({
        clubId: z.string(),
        userId: z.string(),
        role: z.string().default("Member"),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.session) {
        throw new Error("You must be logged in to accept membership requests");
      }
      
      // Use a transaction to ensure both operations succeed or fail together
      return await ctx.db.transaction(async (tx) => {
        // 1. Update the membership request status to Accepted
        const updatedRequest = await tx
          .update(membershipRequest)
          .set({ status: AttendeeStatus.Accepted })
          .where(
            and(
              eq(membershipRequest.clubId, input.clubId),
              eq(membershipRequest.userId, input.userId),
              eq(membershipRequest.status, AttendeeStatus.Pending),
            ),
          )
          .returning();
        
        if (updatedRequest.length === 0) {
          throw new Error("Membership request not found");
        }
        
        // 2. Add the user to club members
        const newMember = await tx
          .insert(clubMembers)
          .values({
            userId: input.userId,
            clubId: input.clubId,
            role: input.role,
          })
          .onConflictDoNothing({
            target: [clubMembers.clubId, clubMembers.userId],
          })
          .returning();
        
          return { status: "success", message: "Member added successfully" };
      });
    }),

    modifyMemberPosition: protectedProcedure
    .input(
      z.object({
        clubId: z.string(),
        userId: z.string(),
        role: z.string(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      if (!ctx.session) {
        throw new Error("You must be logged in to modify member position");
      }
      const updatedMember = await ctx.db
        .update(clubMembers)
        .set({ role: input.role })
        .where(
          and(
            eq(clubMembers.clubId, input.clubId),
            eq(clubMembers.userId, input.userId),
          ),
        )
        .returning();
      return { status: "success", message: "Position updated successfully." };
    }),

    
} satisfies TRPCRouterRecord;

// const eventRoute = new Hono().get("/all",(c)=>{
//   c.
// })
