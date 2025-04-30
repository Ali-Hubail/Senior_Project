CREATE TABLE "transactions" (
	"id" uuid PRIMARY KEY DEFAULT uuid_generate_v4() NOT NULL,
	"name" text NOT NULL,
	"invoice_url" text,
	"amount" numeric(12, 2) NOT NULL,
	"date" timestamp NOT NULL,
	"status" text NOT NULL,
	"description" text NOT NULL,
	"deleted_at" timestamp,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"club_id" uuid NOT NULL
);
--> statement-breakpoint
ALTER TABLE "clubs" ADD COLUMN "budget" numeric(12, 2);--> statement-breakpoint
ALTER TABLE "clubs" ADD COLUMN "balance" numeric(12, 2);--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_club_id_clubs_id_fk" FOREIGN KEY ("club_id") REFERENCES "public"."clubs"("id") ON DELETE no action ON UPDATE no action;