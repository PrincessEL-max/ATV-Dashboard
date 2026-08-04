CREATE TABLE "queue" (
	"id" text PRIMARY KEY,
	"name" text NOT NULL,
	"added_time" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "transactions" (
	"id" text PRIMARY KEY,
	"unit_id" text NOT NULL,
	"unit_name" text NOT NULL,
	"customer_name" text NOT NULL,
	"sessions" integer NOT NULL,
	"amount" integer NOT NULL,
	"start_time" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "units" (
	"id" text PRIMARY KEY,
	"name" text NOT NULL,
	"status" text DEFAULT 'standby' NOT NULL,
	"session_customer_name" text,
	"session_sessions" integer,
	"session_start_time" bigint,
	"session_end_time" bigint
);
