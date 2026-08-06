import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "textes" ADD COLUMN "mode_avance" boolean DEFAULT false;
  ALTER TABLE "textes" ADD COLUMN "image_ouverture_id" integer;
  ALTER TABLE "textes" ADD COLUMN "image_atelier_etabli_id" integer;
  ALTER TABLE "textes" ADD COLUMN "image_atelier_mains_id" integer;
  ALTER TABLE "textes" ADD CONSTRAINT "textes_image_ouverture_id_photos_id_fk" FOREIGN KEY ("image_ouverture_id") REFERENCES "public"."photos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "textes" ADD CONSTRAINT "textes_image_atelier_etabli_id_photos_id_fk" FOREIGN KEY ("image_atelier_etabli_id") REFERENCES "public"."photos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "textes" ADD CONSTRAINT "textes_image_atelier_mains_id_photos_id_fk" FOREIGN KEY ("image_atelier_mains_id") REFERENCES "public"."photos"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "textes_image_ouverture_idx" ON "textes" USING btree ("image_ouverture_id");
  CREATE INDEX "textes_image_atelier_etabli_idx" ON "textes" USING btree ("image_atelier_etabli_id");
  CREATE INDEX "textes_image_atelier_mains_idx" ON "textes" USING btree ("image_atelier_mains_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "textes" DROP CONSTRAINT "textes_image_ouverture_id_photos_id_fk";
  
  ALTER TABLE "textes" DROP CONSTRAINT "textes_image_atelier_etabli_id_photos_id_fk";
  
  ALTER TABLE "textes" DROP CONSTRAINT "textes_image_atelier_mains_id_photos_id_fk";
  
  DROP INDEX "textes_image_ouverture_idx";
  DROP INDEX "textes_image_atelier_etabli_idx";
  DROP INDEX "textes_image_atelier_mains_idx";
  ALTER TABLE "textes" DROP COLUMN "mode_avance";
  ALTER TABLE "textes" DROP COLUMN "image_ouverture_id";
  ALTER TABLE "textes" DROP COLUMN "image_atelier_etabli_id";
  ALTER TABLE "textes" DROP COLUMN "image_atelier_mains_id";`)
}
