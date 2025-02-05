CREATE TABLE "events" (
	"id" text PRIMARY KEY DEFAULT uuid_generate_v4() NOT NULL,
	"title" text,
	"description" text,
	"event_date" timestamp,
	"location" text,
	"capacity" integer,
	"cancellation_deadline" timestamp
);
