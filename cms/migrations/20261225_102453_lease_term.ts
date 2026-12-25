import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`leasing\` ADD \`term_min\` numeric DEFAULT 12 NOT NULL;`)
  await db.run(sql`ALTER TABLE \`leasing\` ADD \`term_max\` numeric DEFAULT 60 NOT NULL;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`leasing\` DROP COLUMN \`term_min\`;`)
  await db.run(sql`ALTER TABLE \`leasing\` DROP COLUMN \`term_max\`;`)
}
