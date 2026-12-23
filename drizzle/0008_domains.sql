CREATE TYPE "public"."domain_request_status" AS ENUM('requested', 'purchased', 'declined', 'failed');--> statement-breakpoint
CREATE TABLE "domain_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"domain" text NOT NULL,
	"price" double precision NOT NULL,
	"renewal_price" double precision,
	"covered" double precision NOT NULL,
	"client_pays" double precision NOT NULL,
	"status" "domain_request_status" DEFAULT 'requested' NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"decided_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "client_projects" ADD COLUMN "domain" text;--> statement-breakpoint
ALTER TABLE "client_projects" ADD COLUMN "vercel_project" text;--> statement-breakpoint
ALTER TABLE "domain_requests" ADD CONSTRAINT "domain_requests_project_id_client_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."client_projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "domain_requests_project_idx" ON "domain_requests" USING btree ("project_id","created_at");