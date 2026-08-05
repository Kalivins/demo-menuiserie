import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "textes_metiers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titre" varchar NOT NULL,
  	"texte" varchar NOT NULL
  );
  
  CREATE TABLE "textes_atelier_paragraphes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"texte" varchar NOT NULL
  );
  
  CREATE TABLE "textes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"telephone" varchar,
  	"courriel" varchar,
  	"adresse" varchar,
  	"horaires" varchar,
  	"accueil_titre" varchar,
  	"accueil_intro" varchar,
  	"savoir_faire_intro" varchar,
  	"atelier_intro" varchar,
  	"contact_intro" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "textes_metiers" ADD CONSTRAINT "textes_metiers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."textes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "textes_atelier_paragraphes" ADD CONSTRAINT "textes_atelier_paragraphes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."textes"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "textes_metiers_order_idx" ON "textes_metiers" USING btree ("_order");
  CREATE INDEX "textes_metiers_parent_id_idx" ON "textes_metiers" USING btree ("_parent_id");
  CREATE INDEX "textes_atelier_paragraphes_order_idx" ON "textes_atelier_paragraphes" USING btree ("_order");
  CREATE INDEX "textes_atelier_paragraphes_parent_id_idx" ON "textes_atelier_paragraphes" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "textes_metiers" CASCADE;
  DROP TABLE "textes_atelier_paragraphes" CASCADE;
  DROP TABLE "textes" CASCADE;`)
}
