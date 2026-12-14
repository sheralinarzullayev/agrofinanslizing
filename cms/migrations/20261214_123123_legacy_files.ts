import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`files\` ADD \`legacy_path\` text;`)
  await db.run(sql`CREATE INDEX \`files_legacy_path_idx\` ON \`files\` (\`legacy_path\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP INDEX \`files_legacy_path_idx\`;`)
  await db.run(sql`ALTER TABLE \`files\` DROP COLUMN \`legacy_path\`;`)
}
