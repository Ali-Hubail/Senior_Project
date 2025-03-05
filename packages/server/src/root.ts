import { chirpRouter } from "./routers/chirp";
import { dashboardRouter } from "./routers/dashboard";
import { demo } from "./routers/demo";
import { clubsRouter } from "./routers/clubs";
import { createTRPCRouter } from "./trpc";
import { capstoneRouter } from "./routers/capstone";
import { eventsRouter } from "./routers/events";
import { profileRouter } from "./routers/profile";

export const appRouter = createTRPCRouter({
  demo: demo,
  chirp: chirpRouter,
  dashboard: dashboardRouter,
  clubs: clubsRouter,
  profile: profileRouter,
  capstone: capstoneRouter,
  events: eventsRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;
