import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`leasing\` DROP COLUMN \`rate_individual\`;`)
  await db.run(sql`ALTER TABLE \`leasing\` DROP COLUMN \`rate_legal\`;`)
  await db.run(sql`ALTER TABLE \`leasing\` DROP COLUMN \`rate_gov\`;`)
  await db.run(sql`ALTER TABLE \`leasing\` DROP COLUMN \`rates_confirmed\`;`)
  await db.run(sql`ALTER TABLE \`leasing\` DROP COLUMN \`term_min_months\`;`)
  await db.run(sql`ALTER TABLE \`leasing\` DROP COLUMN \`term_max_months\`;`)
  await db.run(sql`ALTER TABLE \`leasing\` DROP COLUMN \`term_step_months\`;`)
  await db.run(sql`ALTER TABLE \`leasing\` DROP COLUMN \`down_min_percent\`;`)
  await db.run(sql`ALTER TABLE \`leasing\` DROP COLUMN \`down_max_percent\`;`)
  await db.run(sql`ALTER TABLE \`leasing\` DROP COLUMN \`default_manual_price\`;`)
  await db.run(sql`ALTER TABLE \`leasing\` DROP COLUMN \`price_min\`;`)
  await db.run(sql`ALTER TABLE \`leasing\` DROP COLUMN \`price_max\`;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`leasing\` ADD \`rate_individual\` numeric DEFAULT 24 NOT NULL;`)
  await db.run(sql`ALTER TABLE \`leasing\` ADD \`rate_legal\` numeric DEFAULT 24 NOT NULL;`)
  await db.run(sql`ALTER TABLE \`leasing\` ADD \`rate_gov\` numeric DEFAULT 24 NOT NULL;`)
  await db.run(sql`ALTER TABLE \`leasing\` ADD \`rates_confirmed\` integer DEFAULT false;`)
  await db.run(sql`ALTER TABLE \`leasing\` ADD \`term_min_months\` numeric DEFAULT 12 NOT NULL;`)
  await db.run(sql`ALTER TABLE \`leasing\` ADD \`term_max_months\` numeric DEFAULT 60 NOT NULL;`)
  await db.run(sql`ALTER TABLE \`leasing\` ADD \`term_step_months\` numeric DEFAULT 6 NOT NULL;`)
  await db.run(sql`ALTER TABLE \`leasing\` ADD \`down_min_percent\` numeric DEFAULT 10 NOT NULL;`)
  await db.run(sql`ALTER TABLE \`leasing\` ADD \`down_max_percent\` numeric DEFAULT 70 NOT NULL;`)
  await db.run(sql`ALTER TABLE \`leasing\` ADD \`default_manual_price\` numeric DEFAULT 350000000 NOT NULL;`)
  await db.run(sql`ALTER TABLE \`leasing\` ADD \`price_min\` numeric DEFAULT 50000000 NOT NULL;`)
  await db.run(sql`ALTER TABLE \`leasing\` ADD \`price_max\` numeric DEFAULT 2000000000 NOT NULL;`)
}
