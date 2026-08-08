import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "textes_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"reponse" varchar NOT NULL
  );
  
  ALTER TABLE "textes_questions" ADD CONSTRAINT "textes_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."textes"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "textes_questions_order_idx" ON "textes_questions" USING btree ("_order");
  CREATE INDEX "textes_questions_parent_id_idx" ON "textes_questions" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "textes_questions" CASCADE;`)
}
