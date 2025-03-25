import { betterAuth } from "better-auth";
import { createAuthMiddleware } from "better-auth/api";
import nodemailer from "nodemailer";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@repo/db/client";
import { emailOTP, oAuthProxy, openAPI } from "better-auth/plugins";
import {
  accounts,
  sessions,
  users,
  verifications,
  profiles,
} from "@repo/db/schema";
import { expo } from "@better-auth/expo";

// Replace with your actual default major ID from the majors table

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const auth = betterAuth({
  trustedOrigins: ["exp://"],
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: users,
      account: accounts,
      verification: verifications,
      session: sessions,
      profile: profiles, // Inform better‑auth about the profiles table
    },
  }),
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days
    updateAge: 60 * 60 * 24, // 1 day
    cookieCache: {
      enabled: true,
      maxAge: 60 * 60 * 24 * 3,
    },
  },
  user: {
    additionalFields: {
      isSubscribed: {
        type: "boolean",
        required: false,
      },
    },
  },
  plugins: [
    openAPI(),
    expo(),
    oAuthProxy(),
    emailOTP({
      otpLength: 4,
      sendVerificationOnSignUp: true,
      async sendVerificationOTP({ email, otp, type }) {
        const mail = await transporter.sendMail({
          from: `KFUPM Community <${process.env.EMAIL_USER}>`,
          to: email,
          subject: "KFUPM Community Email Verification",
          html: `Your verification code is <b>${otp}</b>`,
        });
        console.log("OTP email sent, messageId:", mail.messageId);
      },
    }),
  ],
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    autoSignIn: true,
  },
  advanced: {
    defaultCookieAttributes: {
      sameSite: "none",
      secure: true,
    },
  },
  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path.startsWith("/sign-up")) {
        const newSession = ctx.context.newSession;
        if (newSession) {
          try {
            await db
              .insert(profiles)
              .values({
                user_id: newSession.user.id,
                bio: null,
                majorId: null,
                image: null,
              })
              .execute();
            console.log("Profile created for user:", newSession.user.id);
          } catch (error) {
            console.error(
              "Error creating profile for user:",
              newSession.user.id,
              error,
            );
          }
        }
      }
    }),
  },
});
