import { create } from "domain";
import {
  InferInsertModel,
  InferSelectModel,
  relations,
  sql,
} from "drizzle-orm";
import {
  pgTable,
  text,
  timestamp,
  boolean,
  uuid,
  integer,
  primaryKey,
  uniqueIndex,
  pgEnum,
  numeric,
} from "drizzle-orm/pg-core";
import { join } from "path";
import { permission, title } from "process";

export const roleEnum = pgEnum("event_owner_type", [
  "club",
  "department",
  "administration",
  "others",
]);

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull(),
  major: text("major"),
  image: text("image"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
  role: roleEnum("user_role").notNull().default("others"),
  banned: boolean("banned"),
  banReason: text("ban_reason"),
  banExpires: timestamp("ban_expires"),
  isSubscribed: boolean("is_subscribed"),
});

export const adminGroups = pgTable("admin_groups", {
  id: uuid("id")
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  user_id: text("user_id").notNull(), // The ID of the user who belongs to this group
  name: text("name").notNull(), // The name of the admin group (e.g. "Marketing Department")
  type: roleEnum("type").notNull(), // Should be either "administration" or "department"
});

export const profiles = pgTable("profiles", {
  user_id: text("user_id")
    .primaryKey()
    .references(() => users.id),
  bio: text("bio"),
  majorId: uuid("major_id").references(() => majors.id), // references the majors table
  image: text("image"),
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
//   cancellationDeadline: timunestamp("cancellation_deadline", {}), // Cancellation deadline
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
  // Exactly one of these should be non-null
  clubId: uuid("club_id").references(() => clubs.id),
  departmentId: uuid("department_id").references(() => departments.id),
  administrationId: uuid("administration_id").references(
    () => administrations.id,
  ),
  image: text("image"),
  created_at: timestamp("created_at").notNull().defaultNow(),
  updated_at: timestamp("updated_at"),
  deleted_at: timestamp("deleted_at"),
  budget: numeric("budget", { precision: 12, scale: 2 }),
});
// ctx user id -> club memebers,
//

export const eventOwners = pgTable("event_owners", {
  id: uuid("id")
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  name: text("name").notNull(),
  club_id: uuid("club_id").references(() => clubs.id), // Ensure you have a 'clubs' table defined
  type: roleEnum("type").notNull(),
  image: text("image"),
});

// Capstone related schemas

export const ideas = pgTable("ideas", {
  id: text("id")
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  creatorId: text("creator_id")
    .notNull()
    .references(() => users.id),
  image: text("image"),
  created_at: timestamp("created_at").notNull().defaultNow(),
  updated_at: timestamp("updated_at"),
  deleted_at: timestamp("deleted_at"),
});

export const ideaMembers = pgTable("idea_members", {
  idea_id: text("idea_id")
    .notNull()
    .references(() => ideas.id),
  user_id: text("user_id")
    .notNull()
    .references(() => users.id),
  role: text("role").notNull(),
});

export const ideaRequests = pgTable("idea_requests", {
  id: text("id")
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  user_id: text("user_id")
    .notNull()
    .references(() => users.id),
  idea_id: text("idea_id")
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
    user_id: text("user_id")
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
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  presidentId: text("president_id")
    .notNull()
    .references(() => users.id),
  gender: text({ enum: ["Male", "Female", "Mixed"] }).notNull(),
  budget: numeric("budget", { precision: 12, scale: 2 }),
  balance: numeric("balance", { precision: 12, scale: 2 }),
});

export const clubMembers = pgTable(
  "club_members",
  {
    clubId: uuid("club_id")
      .notNull()
      .references(() => clubs.id),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    role: text("role").notNull(),
    joinedAt: timestamp("joined_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("clubMemberId").on(t.clubId, t.userId)],
);

export const clubRelation = relations(clubs, ({ many }) => ({
  events: many(events),
  clubMembers: many(clubMembers),
}));

export const eventClubsRelation = relations(events, ({ one }) => ({
  club: one(clubs, {
    fields: [events.clubId],
    references: [clubs.id],
  }),
}));
export const membersRelation = relations(clubMembers, ({ one }) => ({
  club: one(clubs, {
    fields: [clubMembers.clubId],
    references: [clubs.id],
  }),
  users: one(users, {
    fields: [clubMembers.userId],
    references: [users.id],
  }),
}));

export const clubPosts = pgTable("club_posts", {
  id: uuid("id")
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  title: text("title").notNull(),
  clubId: uuid("club_id")
    .notNull()
    .references(() => clubs.id),
  creatorId: text("user_id")
    .notNull()
    .references(() => users.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  image: text("image"),
});
export const membershipStatusEnum = pgEnum("status", [
  "Accepted",
  "Rejected",
  "Pending",
  "Cancelled",
]);
export const membershipRequest = pgTable(
  "membership_requests",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`uuid_generate_v4()`),
    clubId: uuid("club_id")
      .notNull()
      .references(() => clubs.id),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    status: membershipStatusEnum("status").default("Pending"),
    requestedAt: timestamp("requested_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("membershipRequestId").on(t.clubId, t.userId)],
);

export const clubAdmins = pgTable(
  "club_admins",
  {
    clubId: uuid("club_id")
      .notNull()
      .references(() => clubs.id),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    role: text("role").notNull(),
  },
  (t) => [primaryKey({ name: "club_admin_pk", columns: [t.clubId, t.userId] })],
);

export const departments = pgTable("departments", {
  id: uuid("id")
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  name: text("name").notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Department Members Join Table
export const departmentMembers = pgTable(
  "department_members",
  {
    departmentId: uuid("department_id")
      .notNull()
      .references(() => departments.id),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    role: text("role").notNull(),
    joinedAt: timestamp("joined_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("department_member_unique").on(t.departmentId, t.userId)],
);

// Administrations Table (e.g., committees or administrative units within departments)
export const administrations = pgTable("administrations", {
  id: uuid("id")
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  name: text("title").notNull(),
  image: text("image"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at"),
});

// Administration Members Join Table
export const administrationMembers = pgTable(
  "administration_members",
  {
    administrationId: uuid("administration_id")
      .notNull()
      .references(() => administrations.id),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    role: text("role"),
    joinedAt: timestamp("joinedAt").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("administration_member_unique").on(
      t.administrationId,
      t.userId,
    ),
  ],
);

export const majors = pgTable("majors", {
  id: uuid("id")
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  name: text("name").notNull(),
  departmentId: uuid("department_id")
    .notNull()
    .references(() => departments.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
export const attendeeStatusEnum = pgEnum("status", [
  "Accepted",
  "Rejected",
  "Pending",
  "Cancelled",
]);
export const attendances = pgTable(
  "attendances",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`uuid_generate_v4()`),
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    status: attendeeStatusEnum("status").default("Pending"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("eventAttendancesId").on(t.eventId, t.userId)],
);

export const transactions = pgTable("transactions", {
  id: uuid("id")
    .primaryKey()
    .default(sql`uuid_generate_v4()`),
  name: text("name").notNull(),
  invoiceUrl: text("invoice_url"),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(), // Changed float to numeric
  date: timestamp("date").notNull(),
  status: text("status", { enum: ["deposit", "withdrawal"] }).notNull(),
  description: text("description").notNull(),
  deletedAt: timestamp("deleted_at"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  clubId: uuid("club_id")
    .notNull()
    .references(() => clubs.id),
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
export type AttendanceStatus = ["Accepted", "Rejected", "Pending", "Cancelled"];
