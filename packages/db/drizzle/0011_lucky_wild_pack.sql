ALTER TABLE "users" ADD COLUMN "user_role" "event_owner_type" DEFAULT 'others' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "role";