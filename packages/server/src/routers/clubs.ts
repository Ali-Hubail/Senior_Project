import type { TRPCRouterRecord } from "@trpc/server";
import { protectedProcedure, publicProcedure } from "../trpc";
import { asc } from "drizzle-orm";
import { clubs, events } from "@repo/db/schema";

export const clubsRouter = {
  getAllEvents: publicProcedure.query(async ({ ctx }) => {
    const allEvents = await ctx.db
      .select()
      .from(events)
      .orderBy(asc(events.eventDate));
    return allEvents;
  }),

  // add new endpoints for the clubs sub-system down here
  getClubInfo: publicProcedure.query(async ({ ctx }) => {
    const allEvents = await ctx.db
      .select()
      .from(clubs)
      .orderBy(asc(clubs.createdAt));
    return allEvents;
  }),
} satisfies TRPCRouterRecord;

// const eventRoute = new Hono().get("/all",(c)=>{
//   c.
// })
