import { Resend } from "resend";
import nodemailer from "nodemailer";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@repo/db/client";
import { emailOTP, oAuthProxy, openAPI, twoFactor } from "better-auth/plugins";
import { accounts, sessions, users, verifications } from "@repo/db/schema";
import { expo } from "@better-auth/expo";
const resend = new Resend(process.env.RESEND_API_KEY);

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
        console.log(mail.messageId);
      },
    }),
  ],
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    autoSignIn: true,

    //sendResetPassword: async ({ user, url }) => {
    //  await sendEmail(...);  use @sendgrid/mail or any other email service
    //},
  },

  advanced: {
    defaultCookieAttributes: {
      sameSite: "none",
      secure: true,
    },
  },
});
