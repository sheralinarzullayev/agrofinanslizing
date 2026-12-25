import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`home_blocks\` ADD \`hero_season\` integer DEFAULT true;`)
  await db.run(sql`ALTER TABLE \`home_blocks\` ADD \`card_tilt\` integer DEFAULT true;`)
  await db.run(sql`ALTER TABLE \`decorations\` ADD \`sun_theme\` integer DEFAULT true;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`numbers_years_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`numbers_years_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`numbers_years_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`numbers_years_en\` text;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`home_blocks\` DROP COLUMN \`hero_season\`;`)
  await db.run(sql`ALTER TABLE \`home_blocks\` DROP COLUMN \`card_tilt\`;`)
  await db.run(sql`ALTER TABLE \`decorations\` DROP COLUMN \`sun_theme\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`numbers_years_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`numbers_years_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`numbers_years_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`numbers_years_en\`;`)
}
