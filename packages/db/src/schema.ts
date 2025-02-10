import {
  InferInsertModel,
  InferSelectModel,
  relations,
  sql,
} from "drizzle-orm";
import { varchar } from "drizzle-orm/mysql-core";
import {
  pgTable,
  text,
  timestamp,
  boolean,
  uuid,
  integer,
} from "drizzle-orm/pg-core";
import { join } from "path";
import { permission, title } from "process";

export const users = pgTable("users", {
  id: uuid("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
  role: text("role"),
  banned: boolean("banned"),
  banReason: text("ban_reason"),
  banExpires: timestamp("ban_expires"),
  isSubscribed: boolean("is_subscribed"),
});

export const sessions = pgTable("sessions", {
  id: uuid("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  impersonatedBy: text("impersonated_by"),
});

export const accounts = pgTable("accounts", {
  id: uuid("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
});

export const verifications = pgTable("verifications", {
  id: uuid("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at"),
  updatedAt: timestamp("updated_at"),
});

export const chirps = pgTable("chirps", {
  id: uuid("id")
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  chirp: text("chirp"),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  created_at: timestamp("created_at").notNull().defaultNow(),
  updated_at: timestamp("updated_at").notNull().defaultNow(),
});

export const userChirpRelation = relations(users, ({ many }) => ({
  chirps: many(chirps),
}));

export const chirpUserRelation = relations(chirps, ({ one }) => ({
  user: one(users, {
    fields: [chirps.userId],
    references: [users.id],
  }),
}));
// export const events = pgTable("events", {
//   // Primary Key
//   title: varchar("title", { length: 255 }), // Title of the event
//   description: varchar("description", { length: 1024 }), // Description of the event
//   eventDate: timestamp("event_date"), // Date and time of the event
//   location: varchar("location", { length: 255 }), // Location of the event
//   capacity: integer("capacity"), // Capacity of the event
//   cancellationDeadline: timestamp("cancellation_deadline", {}), // Cancellation deadline
// });
export const events = pgTable("events", {
  id: uuid("id")
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  title: text("title", {}), // Title of the event
  description: text("description", {}), // Description of the event
  eventDate: timestamp("event_date"), // Date and time of the event
  location: text("location", {}), // Location of the event
  capacity: integer("capacity"), // Capacity of the event
  cancellationDeadline: timestamp("cancellation_deadline", {}),
});

// Capstone related schemas

export const ideas = pgTable("ideas", {
  id: uuid("id")
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  creatorId: uuid("creator_id")
    .notNull()
    .references(() => users.id), // Adjusted to `text`
});

export const ideaMembers = pgTable("idea_members", {
  idea_id: uuid("idea_id")
    .notNull()
    .references(() => ideas.id),
  user_id: uuid("user_id")
    .notNull()
    .references(() => users.id),
  role: text("role").notNull(),
});

export const ideaRequests = pgTable("idea_requests", {
  id: uuid("id")
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  user_id: uuid("user_id")
    .notNull()
    .references(() => users.id),
  idea_id: uuid("idea_id")
    .notNull()
    .references(() => ideas.id),
  status: text("status").notNull(),
  requested_at: timestamp("requested_at").notNull().defaultNow(),
});

export const capstoneMembershipRequest = pgTable(
  "capstone_membership_requests",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`uuid_generate_v4()`),
    user_id: uuid("user_id")
      .notNull()
      .references(() => users.id),
    capstone_id: uuid("capstone_id")
      .notNull()
      .references(() => ideas.id),
    status: text("status").notNull(),
    requested_at: timestamp("requested_at").notNull().defaultNow(),
  },
);

//Club Schema
export const clubs = pgTable("clubs", {
  id: uuid("id")
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  name: text("name").notNull(),
  description: text("description"),
  image: text("image"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
  presidentId: uuid("president_id")
    .notNull()
    .references(() => users.id),
});

export const clubMembers = pgTable("club_members", {
  clubId: uuid("club_id")
    .notNull()
    .references(() => clubs.id),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  role: text("role").notNull(),
  joinedAt: timestamp("joined_at").notNull().defaultNow(),
});

export const clubPosts = pgTable("club_posts", {
  id: uuid("id")
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  title: text("title").notNull(),
  clubId: uuid("club_id")
    .notNull()
    .references(() => clubs.id),
  creatorId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  image: text("image"),
});

export const membershipRequest = pgTable("membership_requests", {
  id: uuid("id")
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  clubId: uuid("club_id")
    .notNull()
    .references(() => clubs.id),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  status: text("status").notNull(),
  requestedAt: timestamp("requested_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const clubAdmins = pgTable("club_admins", {
  clubId: uuid("club_id")
    .notNull()
    .references(() => clubs.id),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  role: text("role").notNull(),
});

export const departments = pgTable("departments", {
  id: uuid("id")
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
});

export const majors = pgTable("majors", {
  id: uuid("id")
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  name: text("name").notNull(),
  departmentId: uuid("department_id")
    .notNull()
    .references(() => departments.id),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
});

export type Session = InferSelectModel<typeof sessions>;
export type User = InferSelectModel<typeof users>;
export type Account = InferSelectModel<typeof accounts>;
export type ReadChirp = InferSelectModel<typeof chirps>;
export type WriteChirp = InferInsertModel<typeof chirps>;

// Capstone related types
export type Idea = InferSelectModel<typeof ideas>;
export type IdeaMember = InferSelectModel<typeof ideaMembers>;
export type IdeaRequest = InferSelectModel<typeof ideaRequests>;
export type CapstoneMembershipRequest = InferSelectModel<
  typeof capstoneMembershipRequest
>;
