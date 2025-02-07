import type { TRPCRouterRecord } from "@trpc/server";
import { protectedProcedure } from "../trpc";
import { asc } from "drizzle-orm";
import { events } from "@repo/db/schema";
export const eventRouter = {
  getAllEvents: protectedProcedure.query(async ({ ctx }) => {
    const allEvents = await ctx.db
      .select()
      .from(events)
      .orderBy(asc(events.eventDate));
    return allEvents;
  }),
} satisfies TRPCRouterRecord;

// const eventRoute = new Hono().get("/all",(c)=>{
//   c.
// })
