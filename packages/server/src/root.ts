import { chirpRouter } from "./routers/chirp";
import { dashboardRouter } from "./routers/dashboard";
import { demo } from "./routers/demo";
import { createTRPCRouter } from "./trpc";
import { capstoneRouter } from "./routers/capstone";

export const appRouter = createTRPCRouter({
  demo: demo,
  chirp: chirpRouter,
  dashboard: dashboardRouter,
  capstone: capstoneRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;
