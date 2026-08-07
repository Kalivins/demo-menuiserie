import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "photos" ADD COLUMN "sizes_intermediaire_url" varchar;
  ALTER TABLE "photos" ADD COLUMN "sizes_intermediaire_width" numeric;
  ALTER TABLE "photos" ADD COLUMN "sizes_intermediaire_height" numeric;
  ALTER TABLE "photos" ADD COLUMN "sizes_intermediaire_mime_type" varchar;
  ALTER TABLE "photos" ADD COLUMN "sizes_intermediaire_filesize" numeric;
  ALTER TABLE "photos" ADD COLUMN "sizes_intermediaire_filename" varchar;
  CREATE INDEX "photos_sizes_intermediaire_sizes_intermediaire_filename_idx" ON "photos" USING btree ("sizes_intermediaire_filename");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "photos_sizes_intermediaire_sizes_intermediaire_filename_idx";
  ALTER TABLE "photos" DROP COLUMN "sizes_intermediaire_url";
  ALTER TABLE "photos" DROP COLUMN "sizes_intermediaire_width";
  ALTER TABLE "photos" DROP COLUMN "sizes_intermediaire_height";
  ALTER TABLE "photos" DROP COLUMN "sizes_intermediaire_mime_type";
  ALTER TABLE "photos" DROP COLUMN "sizes_intermediaire_filesize";
  ALTER TABLE "photos" DROP COLUMN "sizes_intermediaire_filename";`)
}
