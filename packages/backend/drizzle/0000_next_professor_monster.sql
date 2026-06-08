CREATE TABLE "urls" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"url_original" varchar(255) NOT NULL,
	"url_short" varchar(255) NOT NULL,
	"path" varchar(1024)
);
--> statement-breakpoint
CREATE INDEX "url_original_idx" ON "urls" USING btree ("url_original");--> statement-breakpoint
CREATE INDEX "url_short_idx" ON "urls" USING btree ("url_short");