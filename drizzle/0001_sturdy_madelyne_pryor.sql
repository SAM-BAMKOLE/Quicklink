CREATE TABLE "click" (
	"id" text PRIMARY KEY NOT NULL,
	"link_id" text NOT NULL,
	"ip_address" text,
	"country" text,
	"city" text,
	"referrer" text,
	"user_agent" text,
	"device" text,
	"browser" text,
	"os" text,
	"is_bot" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "link" (
	"id" text PRIMARY KEY NOT NULL,
	"short_code" text NOT NULL,
	"original_url" text NOT NULL,
	"user_id" text,
	"title" text,
	"password" text,
	"expires_at" timestamp,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL,
	CONSTRAINT "link_short_code_unique" UNIQUE("short_code")
);
--> statement-breakpoint
ALTER TABLE "click" ADD CONSTRAINT "click_link_id_link_id_fk" FOREIGN KEY ("link_id") REFERENCES "public"."link"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "link" ADD CONSTRAINT "link_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "click_link_id_idx" ON "click" USING btree ("link_id");--> statement-breakpoint
CREATE INDEX "click_created_at_idx" ON "click" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "link_short_code_idx" ON "link" USING btree ("short_code");--> statement-breakpoint
CREATE INDEX "link_user_id_idx" ON "link" USING btree ("user_id");