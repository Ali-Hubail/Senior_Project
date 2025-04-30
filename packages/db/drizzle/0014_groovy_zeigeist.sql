ALTER TABLE "events" DROP CONSTRAINT "events_owner_id_event_owners_id_fk";
--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "department_id" uuid;--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "administration_id" uuid;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_administration_id_administrations_id_fk" FOREIGN KEY ("administration_id") REFERENCES "public"."administrations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "events" DROP COLUMN "owner_id";