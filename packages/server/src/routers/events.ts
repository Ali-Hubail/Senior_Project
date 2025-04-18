import { TRPCError, type TRPCRouterRecord } from "@trpc/server";
import { adminProcedure, protectedProcedure, publicProcedure } from "../trpc";
import { and, asc, eq, gte, lt, not, sql } from "drizzle-orm";
import {
  attendances,
  attendeeStatusEnum,
  clubAdmins,
  clubMembers,
  clubs,
  eventOwners,
  events,
  membershipRequest,
  users,
  adminGroups,
} from "@repo/db/schema";
import { z } from "zod";
import { get } from "http";
import { getValues } from "../lib/utils";
import { db } from "@repo/db/client";
const AttendeeStatus = {
  Accepted: "Accepted",
  Rejected: "Rejected",
  Pending: "Pending",
  Cancelled: "Cancelled",
} as const;

const createEventInput = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  eventDate: z.date(),
  location: z.string(),
  capacity: z.number().int().min(1),
  image: z.string().optional(), // image URL from Uploadthing
});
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
          ownerNmae: eventOwners.name,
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
          eventOwners.name,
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

  // ... (other queries and mutations)

  createEvent: adminProcedure
    .input(createEventInput)
    .mutation(async ({ input, ctx }) => {
      const user = ctx.session.user;

      if (user.role === "others") {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "User is not authorized to create events.",
        });
      }
      if (user.role === "club") {
        // For club administrators:
        const clubAdminsArr = await ctx.db
          .select()
          .from(clubAdmins)
          .where(eq(clubAdmins.userId, user.id));

        const clubAdmin = clubAdminsArr[0];
        if (!clubAdmin) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Club admin record not found for this user.",
          });
        }
        // Look up the corresponding event owner record for the club.
        const ownerArr = await ctx.db
          .select()
          .from(eventOwners)
          .where(eq(eventOwners.club_id, clubAdmin.clubId));
        const ownerRecord = ownerArr[0];
        if (!ownerRecord) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Event owner not found for this club.",
          });
        }

        const [newEvent] = await ctx.db
          .insert(events)
          .values({
            title: input.title,
            description: input.description,
            eventDate: input.eventDate,
            location: input.location,
            capacity: input.capacity,
            cancellationDeadline: null, // Always null for now.
            image: input.image,
            clubId: clubAdmin.clubId,
            owner_id: ownerRecord.id,
          })
          .returning();
        return newEvent;
      }
      if (["administration", "department"].includes(user.role)) {
        // For administration/department admins:
        const adminGroupsArr = await ctx.db
          .select()
          .from(adminGroups)
          .where(eq(adminGroups.user_id, user.id));
        const adminGroup = adminGroupsArr[0];

        if (!adminGroup) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "User is not associated with any admin group.",
          });
        }
        // Find the eventOwner record matching the admin group.
        const ownerArr = await ctx.db
          .select()
          .from(eventOwners)
          .where(
            and(
              eq(eventOwners.name, adminGroup.name),
              eq(eventOwners.type, adminGroup.type),
            ),
          );
        const ownerRecord = ownerArr[0];
        if (!ownerRecord) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message:
              "Event owner for the admin group not found. Please ensure the admin group is configured with an event owner.",
          });
        }
        const [newEvent] = await ctx.db
          .insert(events)
          .values({
            title: input.title,
            description: input.description,
            eventDate: input.eventDate,
            location: input.location,
            capacity: input.capacity,
            cancellationDeadline: null, // Always null for now.
            image: input.image,
            clubId: null,
            owner_id: ownerRecord.id,
          })
          .returning();

        return newEvent;
      }
    }),
} satisfies TRPCRouterRecord;

// const eventRoute = new Hono().get("/all",(c)=>{
//   c.
// })
