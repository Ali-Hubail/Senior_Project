ALTER TABLE "events" RENAME COLUMN "ownerID" TO "owner_id";--> statement-breakpoint
ALTER TABLE "events" DROP CONSTRAINT "events_ownerID_event_owners_id_fk";
--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_owner_id_event_owners_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."event_owners"("id") ON DELETE no action ON UPDATE no action;