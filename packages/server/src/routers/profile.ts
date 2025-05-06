import type { TRPCRouterRecord } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, publicProcedure } from "../trpc";
import { majors, profiles, users } from "@repo/db/schema";
import { eq } from "drizzle-orm";

export const profileRouter = {
  // Gets the current user's profile info (bio, major name, name, image)
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.session.user.id;

    const result = await ctx.db
      .select({
        bio: profiles.bio,
        major: majors.name,
        name: users.name,
        image: profiles.image,
      })
      .from(profiles)
      .innerJoin(users, eq(profiles.user_id, users.id))
      .innerJoin(majors, eq(profiles.majorId, majors.id))
      .where(eq(profiles.user_id, userId))
      .limit(1)
      .execute();

    if (result.length === 0) {
      throw new Error("Profile not found");
    }

    return result[0];
  }),

  // Gets any user's profile info based on the provided userId
  getUserProfile: protectedProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ ctx, input }) => {
      const result = await ctx.db
        .select({
          bio: profiles.bio,
          major: majors.name,
          name: users.name,
          image: profiles.image,
        })
        .from(profiles)
        .innerJoin(users, eq(profiles.user_id, users.id))
        .innerJoin(majors, eq(profiles.majorId, majors.id))
        .where(eq(profiles.user_id, input.userId))
        .limit(1)
        .execute();

      if (result.length === 0) {
        throw new Error("Profile not found");
      }

      return result[0];
    }),

  updateProfile: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1, "Name is required"),
        bio: z.string().max(255, "Bio is to much").optional(),
        major: z.string().optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.session.user.id;
      const { name, bio, major } = input;

      // Update the profiles table with Drizzle ORM
      await ctx.db
        .update(profiles)
        .set({
          bio,
          majorId: major, // assuming major is provided as the major id from the dropdown
        })
        .where(eq(profiles.user_id, userId))
        .execute();

      // Update the user's name in the users table
      await ctx.db
        .update(users)
        .set({ name })
        .where(eq(users.id, userId))
        .execute();

      return { success: true };
    }),

  updateImage: protectedProcedure
    .input(
      z.object({
        image: z.string(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const userId = ctx.session.user.id;
      const { image } = input;

      // Update the profiles table with Drizzle ORM
      await ctx.db
        .update(profiles)
        .set({
          image,
        })
        .where(eq(profiles.user_id, userId))
        .execute();

      // Update the user's name in the users table
      await ctx.db
        .update(users)
        .set({ image })
        .where(eq(users.id, userId))
        .execute();

      return { success: true };
    }),

  getMajors: publicProcedure.query(async ({ ctx }) => {
    const result = await ctx.db.select().from(majors).execute();
    return result;
  }),
} satisfies TRPCRouterRecord;
