CREATE TYPE "public"."admin_file_kind" AS ENUM('private', 'site');--> statement-breakpoint
CREATE TABLE "admin_files" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid,
	"kind" "admin_file_kind" NOT NULL,
	"pathname" text NOT NULL,
	"file_name" text NOT NULL,
	"content_type" text NOT NULL,
	"size" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "project_files" ADD COLUMN "from_admin" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "admin_files" ADD CONSTRAINT "admin_files_project_id_client_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."client_projects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "admin_files_project_idx" ON "admin_files" USING btree ("project_id","created_at");--> statement-breakpoint
CREATE INDEX "admin_files_kind_idx" ON "admin_files" USING btree ("kind","created_at");