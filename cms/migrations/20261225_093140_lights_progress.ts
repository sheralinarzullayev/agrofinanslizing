import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`home_blocks\` ADD \`hero_lights\` integer DEFAULT true;`)
  await db.run(sql`ALTER TABLE \`home_blocks\` ADD \`read_progress\` integer DEFAULT true;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`home_blocks\` DROP COLUMN \`hero_lights\`;`)
  await db.run(sql`ALTER TABLE \`home_blocks\` DROP COLUMN \`read_progress\`;`)
}
