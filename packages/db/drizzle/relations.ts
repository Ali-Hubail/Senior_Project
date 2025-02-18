import { relations } from "drizzle-orm/relations";
import { users, accounts, ideas, capstoneMembershipRequests, chirps, clubs, clubAdmins, clubMembers, clubPosts, events, ideaRequests, departments, majors, membershipRequests, sessions, ideaMembers } from "./schema";

export const accountsRelations = relations(accounts, ({one}) => ({
	user: one(users, {
		fields: [accounts.userId],
		references: [users.id]
	}),
}));

export const usersRelations = relations(users, ({one, many}) => ({
	accounts: many(accounts),
	capstoneMembershipRequests: many(capstoneMembershipRequests),
	ideas: many(ideas),
	chirps: many(chirps),
	clubs: many(clubs),
	clubAdmins: many(clubAdmins),
	clubMembers: many(clubMembers),
	clubPosts: many(clubPosts),
	ideaRequests: many(ideaRequests),
	membershipRequests: many(membershipRequests),
	sessions: many(sessions),
	major: one(majors, {
		fields: [users.major],
		references: [majors.name]
	}),
	ideaMembers: many(ideaMembers),
}));

export const capstoneMembershipRequestsRelations = relations(capstoneMembershipRequests, ({one}) => ({
	idea: one(ideas, {
		fields: [capstoneMembershipRequests.capstoneId],
		references: [ideas.id]
	}),
	user: one(users, {
		fields: [capstoneMembershipRequests.userId],
		references: [users.id]
	}),
}));

export const ideasRelations = relations(ideas, ({one, many}) => ({
	capstoneMembershipRequests: many(capstoneMembershipRequests),
	user: one(users, {
		fields: [ideas.creatorId],
		references: [users.id]
	}),
	ideaRequests: many(ideaRequests),
	ideaMembers: many(ideaMembers),
}));

export const chirpsRelations = relations(chirps, ({one}) => ({
	user: one(users, {
		fields: [chirps.userId],
		references: [users.id]
	}),
}));

export const clubsRelations = relations(clubs, ({one, many}) => ({
	user: one(users, {
		fields: [clubs.presidentId],
		references: [users.id]
	}),
	clubAdmins: many(clubAdmins),
	clubMembers: many(clubMembers),
	clubPosts: many(clubPosts),
	events: many(events),
	membershipRequests: many(membershipRequests),
}));

export const clubAdminsRelations = relations(clubAdmins, ({one}) => ({
	club: one(clubs, {
		fields: [clubAdmins.clubId],
		references: [clubs.id]
	}),
	user: one(users, {
		fields: [clubAdmins.userId],
		references: [users.id]
	}),
}));

export const clubMembersRelations = relations(clubMembers, ({one}) => ({
	club: one(clubs, {
		fields: [clubMembers.clubId],
		references: [clubs.id]
	}),
	user: one(users, {
		fields: [clubMembers.userId],
		references: [users.id]
	}),
}));

export const clubPostsRelations = relations(clubPosts, ({one}) => ({
	club: one(clubs, {
		fields: [clubPosts.clubId],
		references: [clubs.id]
	}),
	user: one(users, {
		fields: [clubPosts.userId],
		references: [users.id]
	}),
}));

export const eventsRelations = relations(events, ({one}) => ({
	club: one(clubs, {
		fields: [events.clubId],
		references: [clubs.id]
	}),
}));

export const ideaRequestsRelations = relations(ideaRequests, ({one}) => ({
	idea: one(ideas, {
		fields: [ideaRequests.ideaId],
		references: [ideas.id]
	}),
	user: one(users, {
		fields: [ideaRequests.userId],
		references: [users.id]
	}),
}));

export const majorsRelations = relations(majors, ({one, many}) => ({
	department: one(departments, {
		fields: [majors.departmentId],
		references: [departments.id]
	}),
	users: many(users),
}));

export const departmentsRelations = relations(departments, ({many}) => ({
	majors: many(majors),
}));

export const membershipRequestsRelations = relations(membershipRequests, ({one}) => ({
	club: one(clubs, {
		fields: [membershipRequests.clubId],
		references: [clubs.id]
	}),
	user: one(users, {
		fields: [membershipRequests.userId],
		references: [users.id]
	}),
}));

export const sessionsRelations = relations(sessions, ({one}) => ({
	user: one(users, {
		fields: [sessions.userId],
		references: [users.id]
	}),
}));

export const ideaMembersRelations = relations(ideaMembers, ({one}) => ({
	idea: one(ideas, {
		fields: [ideaMembers.ideaId],
		references: [ideas.id]
	}),
	user: one(users, {
		fields: [ideaMembers.userId],
		references: [users.id]
	}),
}));