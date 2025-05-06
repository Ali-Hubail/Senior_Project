import { TRPCError, type TRPCRouterRecord } from "@trpc/server";
import { adminProcedure, protectedProcedure, publicProcedure } from "../trpc";
import { and, asc, eq, gte, lt, not, sql, or, isNull } from "drizzle-orm";
import {
  attendances,
  attendeeStatusEnum,
  clubAdmins,
  clubs,
  departments,
  administrations,
  departmentMembers,
  administrationMembers,
  events,
  adminGroups,
} from "@repo/db/schema";
import { z } from "zod";
import { getValues } from "../lib/utils";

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
        departmentId: events.departmentId,
        administrationId: events.administrationId,
        ownerImage:
          sql<string>`COALESCE(${clubs.image}, ${departments.image}, ${administrations.image})`.as(
            "ownerImage",
          ),
        eventType:
          sql<string>`CASE WHEN ${events.clubId} IS NOT NULL THEN 'club' WHEN ${events.departmentId} IS NOT NULL THEN 'department' ELSE 'administration' END`.as(
            "eventType",
          ),
        eventImage: events.image,
        registeredCount: sql<number>`COALESCE(COUNT(${attendances.id}), 0)`.as(
          "registeredCount",
        ),
      })
      .from(events)
      .leftJoin(clubs, eq(events.clubId, clubs.id))
      .leftJoin(departments, eq(events.departmentId, departments.id))
      .leftJoin(
        administrations,
        eq(events.administrationId, administrations.id),
      )
      .leftJoin(
        attendances,
        and(
          eq(attendances.eventId, events.id),
          eq(attendances.status, AttendeeStatus.Accepted),
        ),
      )
      .groupBy(
        events.id,
        clubs.image,
        departments.image,
        administrations.image,
        events.image,
      )
      .orderBy(asc(events.eventDate));

    allEvents.forEach((event) => {
      console.log(`Event ID: ${event.id}, type: ${event.eventType}}`);
    });

    return allEvents.map((event) => ({
      ...event,
      isFull:
        event.capacity != null
          ? event.registeredCount >= event.capacity
          : false,
    }));
  }),
  getEventById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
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
          departmentId: events.departmentId,
          budget: events.budget,
          administrationId: events.administrationId,
          ownerImage:
            sql<string>`COALESCE(${clubs.image}, ${departments.image}, ${administrations.image})`.as(
              "ownerImage",
            ),
          ownerName:
            sql<string>`COALESCE(${clubs.name}, ${departments.name}, ${administrations.name})`.as(
              "ownerName",
            ),
          eventImage: events.image,
          eventType:
            sql<string>`CASE WHEN ${events.clubId} IS NOT NULL THEN 'club' WHEN ${events.departmentId} IS NOT NULL THEN 'department' ELSE 'administration' END`.as(
              "eventType",
            ),
          registeredCount:
            sql<number>`COALESCE(COUNT(${attendances.id}), 0)`.as(
              "registeredCount",
            ),
        })
        .from(events)
        .leftJoin(clubs, eq(events.clubId, clubs.id))
        .leftJoin(departments, eq(events.departmentId, departments.id))
        .leftJoin(
          administrations,
          eq(events.administrationId, administrations.id),
        )
        .leftJoin(
          attendances,
          and(
            eq(attendances.eventId, events.id),
            eq(attendances.status, AttendeeStatus.Accepted),
          ),
        )
        .where(eq(events.id, input.id))
        .groupBy(
          events.id,
          clubs.image,
          events.budget,
          departments.image,
          administrations.image,
          clubs.name,
          departments.name,
          administrations.name,
          events.image,
        )
        .then((results) => results[0]);

      console.log(
        `Event ID: ${event.id}, Name: ${event.ownerName}, type: ${event.eventType}`,
      );

      return {
        ...event,
        isFull:
          event.capacity != null
            ? event.registeredCount >= event.capacity
            : false,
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
    return await ctx.db
      .select()
      .from(attendances)
      .innerJoin(events, eq(attendances.eventId, events.id))
      .innerJoin(clubs, eq(events.clubId, clubs.id))
      .where(
        and(
          eq(attendances.userId, ctx.session.user.id),
          eq(attendances.status, AttendeeStatus.Accepted),
          lt(events.eventDate, new Date(Date.now())),
        ),
      );
  }),

  upcomingUserEvents: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.session) {
      throw new Error("You must be logged in to join an event");
    }
    return await ctx.db
      .select()
      .from(attendances)
      .innerJoin(events, eq(attendances.eventId, events.id))
      .innerJoin(clubs, eq(events.clubId, clubs.id))
      .where(
        and(
          eq(attendances.userId, ctx.session.user.id),
          not(eq(attendances.status, AttendeeStatus.Rejected)),
          not(eq(attendances.status, AttendeeStatus.Cancelled)),
          gte(events.eventDate, new Date(Date.now())),
        ),
      );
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
              eq(attendances.userId, ctx.session.user.id),
              eq(attendances.status, AttendeeStatus.Cancelled),
              eq(attendances.status, AttendeeStatus.Rejected),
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

      // Determine owner by role
      let clubId: string | null = null;
      let departmentId: string | null = null;
      let administrationId: string | null = null;

      if (user.role === "club") {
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
        clubId = clubAdmin.clubId;
      } else if (user.role === "department") {
        const deptArr = await ctx.db
          .select()
          .from(departmentMembers)
          .where(eq(departmentMembers.userId, user.id));
        const dept = deptArr[0];
        if (!dept) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Department admin record not found for this user.",
          });
        }
        departmentId = dept.departmentId;
      } else if (user.role === "administration") {
        const adminArr = await ctx.db
          .select()
          .from(administrationMembers)
          .where(eq(administrationMembers.userId, user.id));
        const admin = adminArr[0];
        if (!admin) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Administration admin record not found for this user.",
          });
        }
        administrationId = admin.administrationId;
      }

      const [newEvent] = await ctx.db
        .insert(events)
        .values({
          title: input.title,
          description: input.description,
          eventDate: input.eventDate,
          location: input.location,
          capacity: input.capacity,
          cancellationDeadline: null,
          image: input.image,
          clubId,
          departmentId,
          administrationId,
        })
        .returning();

      return newEvent;
    }),

  getClubEvents: protectedProcedure.query(async ({ ctx }) => {
    const user = ctx.session.user;
    let clubId: string | null = null;
    let departmentId: string | null = null;
    let administrationId: string | null = null;

    // Determine owner by role
    if (user.role === "club") {
      const [clubAdmin] = await ctx.db
        .select()
        .from(clubAdmins)
        .where(eq(clubAdmins.userId, user.id));
      if (!clubAdmin) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Club admin record not found for this user.",
        });
      }
      clubId = clubAdmin.clubId;
    } else if (user.role === "department") {
      const [dept] = await ctx.db
        .select()
        .from(departmentMembers)
        .where(eq(departmentMembers.userId, user.id));
      if (!dept) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Department member record not found for this user.",
        });
      }
      departmentId = dept.departmentId;
    } else if (user.role === "administration") {
      const [admin] = await ctx.db
        .select()
        .from(administrationMembers)
        .where(eq(administrationMembers.userId, user.id));
      if (!admin) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Administration member record not found for this user.",
        });
      }
      administrationId = admin.administrationId;
    }

    // Fetch all events the user “owns”
    const clubEvents = await ctx.db
      .select()
      .from(events)
      .where(
        and(
          or(
            clubId ? eq(events.clubId, clubId) : undefined,
            departmentId ? eq(events.departmentId, departmentId) : undefined,
            administrationId
              ? eq(events.administrationId, administrationId)
              : undefined,
          ),
          isNull(events.deleted_at),
        ),
      );

    return clubEvents;
  }),

  deleteEvent: protectedProcedure
    .input(z.object({ eventId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const { eventId } = input;
      const deletedEvent = await ctx.db
        .update(events)
        .set({
          deleted_at: new Date(),
        })
        .where(eq(events.id, eventId));
      return deletedEvent;
    }),
} satisfies TRPCRouterRecord;
