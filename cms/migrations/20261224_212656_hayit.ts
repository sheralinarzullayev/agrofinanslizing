import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`decorations\` ADD \`ramazon_date\` text;`)
  await db.run(sql`ALTER TABLE \`decorations\` ADD \`qurbon_date\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`common_holiday_ramazon_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`common_holiday_ramazon_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`common_holiday_ramazon_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`common_holiday_ramazon_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`common_holiday_qurbon_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`common_holiday_qurbon_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`common_holiday_qurbon_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`common_holiday_qurbon_en\` text;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`decorations\` DROP COLUMN \`ramazon_date\`;`)
  await db.run(sql`ALTER TABLE \`decorations\` DROP COLUMN \`qurbon_date\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`common_holiday_ramazon_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`common_holiday_ramazon_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`common_holiday_ramazon_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`common_holiday_ramazon_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`common_holiday_qurbon_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`common_holiday_qurbon_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`common_holiday_qurbon_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`common_holiday_qurbon_en\`;`)
}
