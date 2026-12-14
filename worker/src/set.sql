CREATE TABLE IF NOT EXISTS "visits"(
   "siteid" TEXT PRIMARY KEY, 
   "visits" INT DEFAULT 1
) STRICT;

INSERT INTO "visits"("siteid") VALUES(?)
   ON CONFLICT("siteid") DO UPDATE SET "visits" = "visits" + 1;