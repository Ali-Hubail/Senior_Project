CREATE TYPE "public"."status" AS ENUM('Accepted', 'Rejected', 'Pending', 'Cancelled');--> statement-breakpoint
ALTER TABLE "attendances" ADD COLUMN "status" "status" DEFAULT 'Pending';--> statement-breakpoint
ALTER TABLE "attendances" ADD COLUMN "created_at" timestamp DEFAULT now() NOT NULL;