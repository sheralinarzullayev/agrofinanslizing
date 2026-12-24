import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`managers_items_regions\` (
  	\`order\` integer NOT NULL,
  	\`parent_id\` text NOT NULL,
  	\`value\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`managers_items\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`managers_items_regions_order_idx\` ON \`managers_items_regions\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`managers_items_regions_parent_idx\` ON \`managers_items_regions\` (\`parent_id\`);`)
  await db.run(sql`CREATE TABLE \`managers_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`name\` text NOT NULL,
  	\`phone\` text NOT NULL,
  	\`telegram\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`managers\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`managers_items_order_idx\` ON \`managers_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`managers_items_parent_id_idx\` ON \`managers_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`managers\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`CREATE TABLE \`site_health\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`models_zoom_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`models_zoom_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`models_zoom_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`models_zoom_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`models_prev_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`models_prev_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`models_prev_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`models_prev_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`models_next_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`models_next_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`models_next_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`models_next_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`contact_mgr_select_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`contact_mgr_select_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`contact_mgr_select_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`contact_mgr_select_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`contact_mgr_hint_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`contact_mgr_hint_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`contact_mgr_hint_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`contact_mgr_hint_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`contact_mgr_none_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`contact_mgr_none_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`contact_mgr_none_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`contact_mgr_none_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`contact_mgr_manager_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`contact_mgr_manager_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`contact_mgr_manager_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`contact_mgr_manager_en\` text;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`managers_items_regions\`;`)
  await db.run(sql`DROP TABLE \`managers_items\`;`)
  await db.run(sql`DROP TABLE \`managers\`;`)
  await db.run(sql`DROP TABLE \`site_health\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`models_zoom_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`models_zoom_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`models_zoom_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`models_zoom_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`models_prev_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`models_prev_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`models_prev_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`models_prev_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`models_next_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`models_next_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`models_next_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`models_next_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`contact_mgr_select_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`contact_mgr_select_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`contact_mgr_select_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`contact_mgr_select_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`contact_mgr_hint_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`contact_mgr_hint_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`contact_mgr_hint_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`contact_mgr_hint_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`contact_mgr_none_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`contact_mgr_none_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`contact_mgr_none_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`contact_mgr_none_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`contact_mgr_manager_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`contact_mgr_manager_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`contact_mgr_manager_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`contact_mgr_manager_en\`;`)
}
