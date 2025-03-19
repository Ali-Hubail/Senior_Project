import type { TRPCRouterRecord } from "@trpc/server";
import { protectedProcedure, publicProcedure } from "../trpc";
import { and, asc, eq, gte, lt, not, sql } from "drizzle-orm";
import {
  attendances,
  attendeeStatusEnum,
  clubMembers,
  clubs,
  eventOwners,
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

export const eventsRouter = {
  getUserEvents: publicProcedure.query(async ({ ctx }) => {
    const userEvents = await ctx.db
      .select({ userEventsId: events.id })
      .from(events)
      .leftJoin(attendances, eq(events.id, attendances.eventId))
      .where(eq(attendances.userId, ctx.session!.user.id));
    return userEvents;
  }),

  getUserClubs: publicProcedure.query(async ({ ctx }) => {
    const userClubs = await ctx.db
      .select({ userClubsId: membershipRequest.clubId })
      .from(clubs)
      .leftJoin(membershipRequest, eq(clubs.id, membershipRequest.clubId))
      .where(eq(membershipRequest.userId, ctx.session!.user.id));
    return userClubs;
  }),

  getAllEvents: publicProcedure.query(async ({ ctx }) => {
    const allEvents = await ctx.db
      .select({
        id: events.id,
        title: events.title,
        description: events.description,
        eventDate: events.eventDate,
        location: events.location,
        capacity: events.capacity,
        cancellationDeadline: events.cancellationDeadline,
        clubId: events.clubId,
        ownerImage: eventOwners.image,
        eventImage: events.image,
        eventType: eventOwners.type,
        registeredCount: sql<number>`COALESCE(COUNT(attendances.id), 0)`.as(
          "registeredCount",
        ),
      })
      .from(events)
      .leftJoin(eventOwners, eq(events.owner_id, eventOwners.id))
      .leftJoin(clubs, eq(clubs.id, events.clubId))
      .leftJoin(
        attendances,
        and(
          eq(attendances.eventId, events.id),
          eq(attendances.status, "Accepted"),
        ),
      )
      .groupBy(
        events.id,
        clubs.image,
        eventOwners.image,
        events.image,
        eventOwners.type,
      )
      .orderBy(asc(events.eventDate));

    allEvents.forEach((event) => {
      console.log(
        `Event ID: ${event.id}, Capacity: ${clubs.name}, Registered: ${event.registeredCount}`,
      );
    });

    return allEvents.map((event) => ({
      ...event,
      isFull: event.registeredCount >= event.capacity!, // Ensure TypeScript doesn't complain
    }));
  }),

  getEventById: publicProcedure
    .input(
      z.object({
        id: z.string(),
      }),
    )
    .query(async ({ input, ctx }) => {
      // Adjust the query based on your schema and joins
      const event = await ctx.db
        .select({
          id: events.id,
          title: events.title,
          description: events.description,
          eventDate: events.eventDate,
          location: events.location,
          capacity: events.capacity,
          cancellationDeadline: events.cancellationDeadline,
          clubId: events.clubId,
          ownerImage: eventOwners.image,
          eventImage: events.image,
          eventType: eventOwners.type,
          registeredCount: sql<number>`COALESCE(COUNT(attendances.id), 0)`.as(
            "registeredCount",
          ),
        })
        .from(events)
        .leftJoin(eventOwners, eq(events.owner_id, eventOwners.id))
        .leftJoin(clubs, eq(clubs.id, events.clubId))
        .leftJoin(
          attendances,
          and(
            eq(attendances.eventId, events.id),
            eq(attendances.status, "Accepted"),
          ),
        )
        .where(eq(events.id, input.id))
        .groupBy(
          events.id,
          clubs.image,
          eventOwners.image,
          events.image,
          eventOwners.type,
        )
        .orderBy(asc(events.eventDate))
        .then((results) => results[0]);

      return {
        ...event,
        isFull: event.registeredCount >= event.capacity!,
      };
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

      // If the insert didn't add a row, the user already joined the event
      if (insertedAttendance.length === 0) {
        throw new Error("You have already joined this event.");
      }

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
  previousUserEvents: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.session) {
      throw new Error("You must be logged in to join an event");
    }
    const userEvents = await ctx.db
      .select()
      .from(attendances)
      .innerJoin(events, eq(attendances.eventId, events.id))
      .where(
        and(
          and(
            eq(attendances.userId, ctx.session.user.id),
            eq(attendances.status, AttendeeStatus.Accepted),
          ),
          lt(events.eventDate, new Date(Date.now())),
        ),
      );
    return userEvents;
  }),
  upcomingUserEvents: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.session) {
      throw new Error("You must be logged in to join an event");
    }
    const userEvents = await ctx.db
      .select()
      .from(attendances)
      .innerJoin(events, eq(attendances.eventId, events.id))
      .where(
        and(
          and(
            and(
              eq(attendances.userId, ctx.session.user.id),
              not(eq(attendances.status, AttendeeStatus.Rejected)),
            ),
            not(eq(attendances.status, AttendeeStatus.Cancelled)),
          ),
          gte(events.eventDate, new Date(Date.now())),
        ),
      );

    return userEvents;
  }),

  canceldAttendances: protectedProcedure
    .input(z.object({ eventId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      if (!ctx.session) {
        throw new Error("You must be logged in to join an event");
      }
      const upcoming = await ctx.db.$with("upcoming").as(
        ctx.db
          .select()
          .from(attendances)
          .innerJoin(events, eq(attendances.eventId, events.id))
          .where(
            and(
              and(
                eq(attendances.userId, ctx.session.user.id),

                and(
                  eq(attendances.status, AttendeeStatus.Cancelled),
                  eq(attendances.status, AttendeeStatus.Rejected),
                ),
              ),
              gte(events.eventDate, new Date(Date.now())),
            ),
          ),
      );
      const userEvents = await ctx.db
        .with(upcoming)
        .update(attendances)
        .set({ status: AttendeeStatus.Cancelled })
        .where(
          and(
            eq(attendances.eventId, input.eventId),
            eq(attendances.userId, ctx.session.user.id),
          ),
        )
        .returning();
      return userEvents;
    }),
} satisfies TRPCRouterRecord;

// const eventRoute = new Hono().get("/all",(c)=>{
//   c.
// })
