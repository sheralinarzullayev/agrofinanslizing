import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`texts_home_did_you_know_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`v_uz\` text,
  	\`v_oz\` text,
  	\`v_ru\` text,
  	\`v_en\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_home\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_home_did_you_know_items_order_idx\` ON \`texts_home_did_you_know_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_home_did_you_know_items_parent_id_idx\` ON \`texts_home_did_you_know_items\` (\`_parent_id\`);`)
  await db.run(sql`ALTER TABLE \`home_blocks\` ADD \`did_you_know\` integer DEFAULT true;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`did_you_know_title_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`did_you_know_title_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`did_you_know_title_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`did_you_know_title_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`did_you_know_more_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`did_you_know_more_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`did_you_know_more_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`did_you_know_more_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`did_you_know_of_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`did_you_know_of_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`did_you_know_of_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`did_you_know_of_en\` text;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`texts_home_did_you_know_items\`;`)
  await db.run(sql`ALTER TABLE \`home_blocks\` DROP COLUMN \`did_you_know\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`did_you_know_title_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`did_you_know_title_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`did_you_know_title_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`did_you_know_title_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`did_you_know_more_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`did_you_know_more_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`did_you_know_more_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`did_you_know_more_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`did_you_know_of_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`did_you_know_of_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`did_you_know_of_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`did_you_know_of_en\`;`)
}
