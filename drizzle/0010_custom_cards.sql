CREATE TYPE "public"."file_purpose" AS ENUM('dropbox', 'card');--> statement-breakpoint
ALTER TYPE "public"."message_kind" ADD VALUE 'card';--> statement-breakpoint
CREATE TABLE "custom_cards" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"name" text NOT NULL,
	"front_file_id" uuid NOT NULL,
	"back_file_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "project_files" ADD COLUMN "purpose" "file_purpose" DEFAULT 'dropbox' NOT NULL;--> statement-breakpoint
ALTER TABLE "custom_cards" ADD CONSTRAINT "custom_cards_project_id_client_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."client_projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "custom_cards" ADD CONSTRAINT "custom_cards_front_file_id_project_files_id_fk" FOREIGN KEY ("front_file_id") REFERENCES "public"."project_files"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "custom_cards" ADD CONSTRAINT "custom_cards_back_file_id_project_files_id_fk" FOREIGN KEY ("back_file_id") REFERENCES "public"."project_files"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "custom_cards_project_idx" ON "custom_cards" USING btree ("project_id","created_at");