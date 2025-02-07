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


export const users = pgTable("users", {
  id: text("id").primaryKey(),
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
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  impersonatedBy: text("impersonated_by"),
});

export const accounts = pgTable("accounts", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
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
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at"),
  updatedAt: timestamp("updated_at"),
});

export const chirps = pgTable("chirps", {
  id: text("id")
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  chirp: text("chirp"),
  userId: text("user_id")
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
  id: text("id")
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

export const ideas = pgTable('ideas', {
  id: text('id').primaryKey().default(sql`uuid_generate_v4()`),
  title: text('title').notNull(),
  description: text('description').notNull(),
  creatorId: text('creator_id').notNull().references(() => users.id), // Adjusted to `text`
});

export const ideaMembers = pgTable('idea_members', {
  idea_id: text('idea_id').notNull().references(() => ideas.id),
  user_id: text('user_id').notNull().references(() => users.id),
  role: text('role').notNull(),
});

export const ideaRequests = pgTable('idea_requests', {
  id: text('id').primaryKey().default(sql`uuid_generate_v4()`),
  user_id: text('user_id').notNull().references(() => users.id),
  idea_id: text('idea_id').notNull().references(() => ideas.id),
  status: text('status').notNull(),
  requested_at: timestamp('requested_at').notNull().defaultNow(),
});

export const capstoneMembershipRequest = pgTable('capstone_membership_requests', {
  id: text('id').primaryKey().default(sql`uuid_generate_v4()`),
  user_id: text('user_id').notNull().references(() => users.id),
  capstone_id: text('capstone_id').notNull().references(() => ideas.id),
  status: text('status').notNull(),
  requested_at: timestamp('requested_at').notNull().defaultNow(),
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
export type CapstoneMembershipRequest = InferSelectModel<typeof capstoneMembershipRequest>;


