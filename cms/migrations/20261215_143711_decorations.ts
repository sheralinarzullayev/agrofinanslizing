import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`decorations\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`snow\` integer DEFAULT false,
  	\`snow_amount\` text DEFAULT 'medium',
  	\`snow_until\` text,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`decorations\`;`)
}
