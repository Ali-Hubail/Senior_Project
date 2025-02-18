import { pgTable, text, timestamp, foreignKey, uuid, uniqueIndex, integer, unique, boolean } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const verifications = pgTable("verifications", {
	id: text().primaryKey().notNull(),
	identifier: text().notNull(),
	value: text().notNull(),
	expiresAt: timestamp("expires_at", { mode: 'string' }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }),
	updatedAt: timestamp("updated_at", { mode: 'string' }),
});

export const accounts = pgTable("accounts", {
	id: text().primaryKey().notNull(),
	accountId: text("account_id").notNull(),
	providerId: text("provider_id").notNull(),
	userId: text("user_id").notNull(),
	accessToken: text("access_token"),
	refreshToken: text("refresh_token"),
	idToken: text("id_token"),
	accessTokenExpiresAt: timestamp("access_token_expires_at", { mode: 'string' }),
	refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { mode: 'string' }),
	scope: text(),
	password: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "accounts_user_id_users_id_fk"
		}),
]);

export const capstoneMembershipRequests = pgTable("capstone_membership_requests", {
	id: uuid().default(sql`uuid_generate_v4()`).primaryKey().notNull(),
	userId: text("user_id").notNull(),
	capstoneId: uuid("capstone_id").notNull(),
	status: text().notNull(),
	requestedAt: timestamp("requested_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.capstoneId],
			foreignColumns: [ideas.id],
			name: "capstone_membership_requests_capstone_id_ideas_id_fk"
		}),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "capstone_membership_requests_user_id_users_id_fk"
		}),
]);

export const ideas = pgTable("ideas", {
	id: uuid().default(sql`uuid_generate_v4()`).primaryKey().notNull(),
	title: text().notNull(),
	description: text().notNull(),
	creatorId: text("creator_id").notNull(),
}, (table) => [
	foreignKey({
			columns: [table.creatorId],
			foreignColumns: [users.id],
			name: "ideas_creator_id_users_id_fk"
		}),
]);

export const chirps = pgTable("chirps", {
	id: uuid().default(sql`uuid_generate_v4()`).primaryKey().notNull(),
	chirp: text(),
	userId: text("user_id").notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "chirps_user_id_users_id_fk"
		}),
]);

export const clubs = pgTable("clubs", {
	id: uuid().default(sql`uuid_generate_v4()`).primaryKey().notNull(),
	name: text().notNull(),
	description: text(),
	image: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
	presidentId: text("president_id").notNull(),
	gender: text().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.presidentId],
			foreignColumns: [users.id],
			name: "clubs_president_id_users_id_fk"
		}),
]);

export const clubAdmins = pgTable("club_admins", {
	clubId: uuid("club_id").notNull(),
	userId: text("user_id").notNull(),
	role: text().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.clubId],
			foreignColumns: [clubs.id],
			name: "club_admins_club_id_clubs_id_fk"
		}),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "club_admins_user_id_users_id_fk"
		}),
]);

export const clubMembers = pgTable("club_members", {
	clubId: uuid("club_id").notNull(),
	userId: text("user_id").notNull(),
	role: text().notNull(),
	joinedAt: timestamp("joined_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	uniqueIndex("clubMemberId").using("btree", table.clubId.asc().nullsLast().op("text_ops"), table.userId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.clubId],
			foreignColumns: [clubs.id],
			name: "club_members_club_id_clubs_id_fk"
		}),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "club_members_user_id_users_id_fk"
		}),
]);

export const clubPosts = pgTable("club_posts", {
	id: uuid().default(sql`uuid_generate_v4()`).primaryKey().notNull(),
	title: text().notNull(),
	clubId: uuid("club_id").notNull(),
	userId: text("user_id").notNull(),
	content: text().notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
	image: text(),
}, (table) => [
	foreignKey({
			columns: [table.clubId],
			foreignColumns: [clubs.id],
			name: "club_posts_club_id_clubs_id_fk"
		}),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "club_posts_user_id_users_id_fk"
		}),
]);

export const events = pgTable("events", {
	id: uuid().default(sql`uuid_generate_v4()`).primaryKey().notNull(),
	title: text(),
	description: text(),
	eventDate: timestamp("event_date", { mode: 'string' }),
	location: text(),
	capacity: integer(),
	cancellationDeadline: timestamp("cancellation_deadline", { mode: 'string' }),
	clubId: uuid("club_id").notNull(),
}, (table) => [
	foreignKey({
			columns: [table.clubId],
			foreignColumns: [clubs.id],
			name: "events_club_id_clubs_id_fk"
		}),
]);

export const ideaRequests = pgTable("idea_requests", {
	id: uuid().default(sql`uuid_generate_v4()`).primaryKey().notNull(),
	userId: text("user_id").notNull(),
	ideaId: uuid("idea_id").notNull(),
	status: text().notNull(),
	requestedAt: timestamp("requested_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.ideaId],
			foreignColumns: [ideas.id],
			name: "idea_requests_idea_id_ideas_id_fk"
		}),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "idea_requests_user_id_users_id_fk"
		}),
]);

export const departments = pgTable("departments", {
	id: uuid().default(sql`uuid_generate_v4()`).primaryKey().notNull(),
	name: text().notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
});

export const majors = pgTable("majors", {
	id: uuid().default(sql`uuid_generate_v4()`).primaryKey().notNull(),
	name: text().notNull(),
	departmentId: uuid("department_id").notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.departmentId],
			foreignColumns: [departments.id],
			name: "majors_department_id_departments_id_fk"
		}),
	unique("majors_name_key").on(table.name),
]);

export const membershipRequests = pgTable("membership_requests", {
	id: uuid().default(sql`uuid_generate_v4()`).primaryKey().notNull(),
	clubId: uuid("club_id").notNull(),
	userId: text("user_id").notNull(),
	status: text().notNull(),
	requestedAt: timestamp("requested_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.clubId],
			foreignColumns: [clubs.id],
			name: "membership_requests_club_id_clubs_id_fk"
		}),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "membership_requests_user_id_users_id_fk"
		}),
]);

export const sessions = pgTable("sessions", {
	id: text().primaryKey().notNull(),
	expiresAt: timestamp("expires_at", { mode: 'string' }).notNull(),
	token: text().notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).notNull(),
	ipAddress: text("ip_address"),
	userAgent: text("user_agent"),
	userId: text("user_id").notNull(),
	impersonatedBy: text("impersonated_by"),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "sessions_user_id_users_id_fk"
		}),
	unique("sessions_token_unique").on(table.token),
]);

export const users = pgTable("users", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	email: text().notNull(),
	emailVerified: boolean("email_verified").notNull(),
	image: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
	role: text(),
	banned: boolean(),
	banReason: text("ban_reason"),
	banExpires: timestamp("ban_expires", { mode: 'string' }),
	isSubscribed: boolean("is_subscribed"),
	major: text(),
}, (table) => [
	foreignKey({
			columns: [table.major],
			foreignColumns: [majors.name],
			name: "users_major_fkey"
		}).onUpdate("cascade").onDelete("set null"),
	unique("users_id_key").on(table.id),
	unique("users_email_unique").on(table.email),
]);

export const ideaMembers = pgTable("idea_members", {
	ideaId: uuid("idea_id").notNull(),
	userId: text("user_id").notNull(),
	role: text().notNull(),
	id: uuid().defaultRandom().primaryKey().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.ideaId],
			foreignColumns: [ideas.id],
			name: "idea_members_idea_id_ideas_id_fk"
		}),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "idea_members_user_id_users_id_fk"
		}),
	unique("idea_members_id_key").on(table.id),
]);
