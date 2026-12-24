import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`home_blocks\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`benefits\` integer DEFAULT true,
  	\`models\` integer DEFAULT true,
  	\`promo\` integer DEFAULT true,
  	\`steps\` integer DEFAULT true,
  	\`audience\` integer DEFAULT true,
  	\`agro\` integer DEFAULT true,
  	\`numbers\` integer DEFAULT true,
  	\`partners\` integer DEFAULT true,
  	\`faq\` integer DEFAULT true,
  	\`news\` integer DEFAULT true,
  	\`cta\` integer DEFAULT true,
  	\`map\` integer DEFAULT true,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`home_blocks\`;`)
}
