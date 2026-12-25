import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`texts_home_agro_items\`;`)
  await db.run(sql`DROP TABLE \`texts_pages_agro_pages_pages_tayyor_boglar_offers\`;`)
  await db.run(sql`DROP TABLE \`texts_pages_agro_pages_pages_tayyor_boglar_groups_items\`;`)
  await db.run(sql`DROP TABLE \`texts_pages_agro_pages_pages_tayyor_boglar_groups\`;`)
  await db.run(sql`DROP TABLE \`texts_pages_agro_pages_pages_tayyor_boglar_facts\`;`)
  await db.run(sql`DROP TABLE \`texts_pages_agro_pages_pages_sugorish_tizimi_offers\`;`)
  await db.run(sql`DROP TABLE \`texts_pages_agro_pages_pages_sugorish_tizimi_groups_items\`;`)
  await db.run(sql`DROP TABLE \`texts_pages_agro_pages_pages_sugorish_tizimi_groups\`;`)
  await db.run(sql`DROP TABLE \`texts_pages_agro_pages_pages_sugorish_tizimi_facts\`;`)
  await db.run(sql`DROP TABLE \`texts_pages_agro_pages_pages_eksport_offers\`;`)
  await db.run(sql`DROP TABLE \`texts_pages_agro_pages_pages_eksport_groups_items\`;`)
  await db.run(sql`DROP TABLE \`texts_pages_agro_pages_pages_eksport_groups\`;`)
  await db.run(sql`DROP TABLE \`texts_pages_agro_pages_pages_eksport_facts\`;`)
  await db.run(sql`DROP TABLE \`texts_pages_agro_pages_pages_texnika_offers\`;`)
  await db.run(sql`DROP TABLE \`texts_pages_agro_pages_pages_texnika_groups_items\`;`)
  await db.run(sql`DROP TABLE \`texts_pages_agro_pages_pages_texnika_groups\`;`)
  await db.run(sql`DROP TABLE \`texts_pages_agro_pages_pages_texnika_facts\`;`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_site_photos\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`hero_id\` integer,
  	\`drive_car_id\` integer,
  	\`about_id\` integer,
  	\`og_id\` integer,
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`hero_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`drive_car_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`about_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`og_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`INSERT INTO \`__new_site_photos\`("id", "hero_id", "drive_car_id", "about_id", "og_id", "updated_at", "created_at") SELECT "id", "hero_id", "drive_car_id", "about_id", "og_id", "updated_at", "created_at" FROM \`site_photos\`;`)
  await db.run(sql`DROP TABLE \`site_photos\`;`)
  await db.run(sql`ALTER TABLE \`__new_site_photos\` RENAME TO \`site_photos\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`site_photos_hero_idx\` ON \`site_photos\` (\`hero_id\`);`)
  await db.run(sql`CREATE INDEX \`site_photos_drive_car_idx\` ON \`site_photos\` (\`drive_car_id\`);`)
  await db.run(sql`CREATE INDEX \`site_photos_about_idx\` ON \`site_photos\` (\`about_id\`);`)
  await db.run(sql`CREATE INDEX \`site_photos_og_idx\` ON \`site_photos\` (\`og_id\`);`)
  await db.run(sql`ALTER TABLE \`home_blocks\` DROP COLUMN \`agro\`;`)
  await db.run(sql`ALTER TABLE \`home_blocks\` DROP COLUMN \`agro_cta\`;`)
  await db.run(sql`ALTER TABLE \`home_blocks\` DROP COLUMN \`agro_offer\`;`)
  await db.run(sql`ALTER TABLE \`home_blocks\` DROP COLUMN \`agro_groups\`;`)
  await db.run(sql`ALTER TABLE \`home_blocks\` DROP COLUMN \`agro_other\`;`)
  await db.run(sql`ALTER TABLE \`home_blocks\` DROP COLUMN \`agro_page_cta\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`nav_agro_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`nav_agro_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`nav_agro_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`nav_agro_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`meta_agro_title_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`meta_agro_title_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`meta_agro_title_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`meta_agro_title_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`meta_agro_desc_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`meta_agro_desc_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`meta_agro_desc_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`meta_agro_desc_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`agro_title_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`agro_title_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`agro_title_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`agro_title_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`agro_lead_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`agro_lead_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`agro_lead_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`agro_lead_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`agro_cta_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`agro_cta_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`agro_cta_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`agro_cta_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`numbers_directions_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`numbers_directions_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`numbers_directions_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`numbers_directions_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`numbers_directions_text_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`numbers_directions_text_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`numbers_directions_text_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`numbers_directions_text_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_h1_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_h1_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_h1_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_h1_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_lead_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_lead_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_lead_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_lead_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_more_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_more_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_more_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_more_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_offer_title_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_offer_title_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_offer_title_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_offer_title_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_facts_title_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_facts_title_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_facts_title_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_facts_title_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_photo_todo_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_photo_todo_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_photo_todo_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_photo_todo_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_other_title_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_other_title_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_other_title_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_other_title_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_cta_title_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_cta_title_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_cta_title_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_cta_title_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_cta_text_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_cta_text_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_cta_text_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_cta_text_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_tayyor_boglar_t_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_tayyor_boglar_t_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_tayyor_boglar_t_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_tayyor_boglar_t_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_tayyor_boglar_seo_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_tayyor_boglar_seo_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_tayyor_boglar_seo_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_tayyor_boglar_seo_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_tayyor_boglar_lead_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_tayyor_boglar_lead_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_tayyor_boglar_lead_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_tayyor_boglar_lead_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_tayyor_boglar_intro_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_tayyor_boglar_intro_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_tayyor_boglar_intro_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_tayyor_boglar_intro_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_sugorish_tizimi_t_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_sugorish_tizimi_t_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_sugorish_tizimi_t_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_sugorish_tizimi_t_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_sugorish_tizimi_seo_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_sugorish_tizimi_seo_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_sugorish_tizimi_seo_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_sugorish_tizimi_seo_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_sugorish_tizimi_lead_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_sugorish_tizimi_lead_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_sugorish_tizimi_lead_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_sugorish_tizimi_lead_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_sugorish_tizimi_intro_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_sugorish_tizimi_intro_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_sugorish_tizimi_intro_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_sugorish_tizimi_intro_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_eksport_t_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_eksport_t_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_eksport_t_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_eksport_t_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_eksport_seo_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_eksport_seo_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_eksport_seo_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_eksport_seo_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_eksport_lead_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_eksport_lead_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_eksport_lead_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_eksport_lead_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_eksport_intro_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_eksport_intro_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_eksport_intro_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_eksport_intro_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_texnika_t_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_texnika_t_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_texnika_t_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_texnika_t_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_texnika_seo_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_texnika_seo_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_texnika_seo_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_texnika_seo_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_texnika_lead_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_texnika_lead_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_texnika_lead_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_texnika_lead_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_texnika_intro_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_texnika_intro_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_texnika_intro_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`agro_pages_pages_texnika_intro_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_company\` DROP COLUMN \`news_categories_agro_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_company\` DROP COLUMN \`news_categories_agro_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_company\` DROP COLUMN \`news_categories_agro_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_company\` DROP COLUMN \`news_categories_agro_en\`;`)

  // ── Ma’lumotlar: bog‘ va agro haqidagi matnlarni olib tashlash ──
  // Agro yangiliklari (bo‘lsa) → “Kompaniya” kategoriyasi
  await db.run(sql`UPDATE \`news\` SET \`category\` = 'company' WHERE \`category\` = 'agro';`)
  try { await db.run(sql`UPDATE \`_news_v\` SET \`version_category\` = 'company' WHERE \`version_category\` = 'agro';`) } catch {}
  // Sayt matnlaridagi bog‘/agro jumlalari — cms/text-fixes.ts (sayt ishga tushganda)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`texts_home_agro_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`t_uz\` text,
  	\`t_oz\` text,
  	\`t_ru\` text,
  	\`t_en\` text,
  	\`d_uz\` text,
  	\`d_oz\` text,
  	\`d_ru\` text,
  	\`d_en\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_home\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_home_agro_items_order_idx\` ON \`texts_home_agro_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_home_agro_items_parent_id_idx\` ON \`texts_home_agro_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_tayyor_boglar_offers\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`v_uz\` text,
  	\`v_oz\` text,
  	\`v_ru\` text,
  	\`v_en\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_tayyor_boglar_offers_order_idx\` ON \`texts_pages_agro_pages_pages_tayyor_boglar_offers\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_tayyor_boglar_offers_parent_id_idx\` ON \`texts_pages_agro_pages_pages_tayyor_boglar_offers\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_tayyor_boglar_groups_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`v_uz\` text,
  	\`v_oz\` text,
  	\`v_ru\` text,
  	\`v_en\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages_agro_pages_pages_tayyor_boglar_groups\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_tayyor_boglar_groups_items_order_idx\` ON \`texts_pages_agro_pages_pages_tayyor_boglar_groups_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_tayyor_boglar_groups_items_parent_id_idx\` ON \`texts_pages_agro_pages_pages_tayyor_boglar_groups_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_tayyor_boglar_groups\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`t_uz\` text,
  	\`t_oz\` text,
  	\`t_ru\` text,
  	\`t_en\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_tayyor_boglar_groups_order_idx\` ON \`texts_pages_agro_pages_pages_tayyor_boglar_groups\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_tayyor_boglar_groups_parent_id_idx\` ON \`texts_pages_agro_pages_pages_tayyor_boglar_groups\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_tayyor_boglar_facts\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`k_uz\` text,
  	\`k_oz\` text,
  	\`k_ru\` text,
  	\`k_en\` text,
  	\`v_uz\` text,
  	\`v_oz\` text,
  	\`v_ru\` text,
  	\`v_en\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_tayyor_boglar_facts_order_idx\` ON \`texts_pages_agro_pages_pages_tayyor_boglar_facts\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_tayyor_boglar_facts_parent_id_idx\` ON \`texts_pages_agro_pages_pages_tayyor_boglar_facts\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_sugorish_tizimi_offers\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`v_uz\` text,
  	\`v_oz\` text,
  	\`v_ru\` text,
  	\`v_en\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_sugorish_tizimi_offers_order_idx\` ON \`texts_pages_agro_pages_pages_sugorish_tizimi_offers\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_sugorish_tizimi_offers_parent_id_idx\` ON \`texts_pages_agro_pages_pages_sugorish_tizimi_offers\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_sugorish_tizimi_groups_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`v_uz\` text,
  	\`v_oz\` text,
  	\`v_ru\` text,
  	\`v_en\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages_agro_pages_pages_sugorish_tizimi_groups\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_sugorish_tizimi_groups_items_order_idx\` ON \`texts_pages_agro_pages_pages_sugorish_tizimi_groups_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_sugorish_tizimi_groups_items_parent_id_idx\` ON \`texts_pages_agro_pages_pages_sugorish_tizimi_groups_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_sugorish_tizimi_groups\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`t_uz\` text,
  	\`t_oz\` text,
  	\`t_ru\` text,
  	\`t_en\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_sugorish_tizimi_groups_order_idx\` ON \`texts_pages_agro_pages_pages_sugorish_tizimi_groups\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_sugorish_tizimi_groups_parent_id_idx\` ON \`texts_pages_agro_pages_pages_sugorish_tizimi_groups\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_sugorish_tizimi_facts\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`k_uz\` text,
  	\`k_oz\` text,
  	\`k_ru\` text,
  	\`k_en\` text,
  	\`v_uz\` text,
  	\`v_oz\` text,
  	\`v_ru\` text,
  	\`v_en\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_sugorish_tizimi_facts_order_idx\` ON \`texts_pages_agro_pages_pages_sugorish_tizimi_facts\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_sugorish_tizimi_facts_parent_id_idx\` ON \`texts_pages_agro_pages_pages_sugorish_tizimi_facts\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_eksport_offers\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`v_uz\` text,
  	\`v_oz\` text,
  	\`v_ru\` text,
  	\`v_en\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_eksport_offers_order_idx\` ON \`texts_pages_agro_pages_pages_eksport_offers\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_eksport_offers_parent_id_idx\` ON \`texts_pages_agro_pages_pages_eksport_offers\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_eksport_groups_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`v_uz\` text,
  	\`v_oz\` text,
  	\`v_ru\` text,
  	\`v_en\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages_agro_pages_pages_eksport_groups\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_eksport_groups_items_order_idx\` ON \`texts_pages_agro_pages_pages_eksport_groups_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_eksport_groups_items_parent_id_idx\` ON \`texts_pages_agro_pages_pages_eksport_groups_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_eksport_groups\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`t_uz\` text,
  	\`t_oz\` text,
  	\`t_ru\` text,
  	\`t_en\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_eksport_groups_order_idx\` ON \`texts_pages_agro_pages_pages_eksport_groups\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_eksport_groups_parent_id_idx\` ON \`texts_pages_agro_pages_pages_eksport_groups\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_eksport_facts\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`k_uz\` text,
  	\`k_oz\` text,
  	\`k_ru\` text,
  	\`k_en\` text,
  	\`v_uz\` text,
  	\`v_oz\` text,
  	\`v_ru\` text,
  	\`v_en\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_eksport_facts_order_idx\` ON \`texts_pages_agro_pages_pages_eksport_facts\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_eksport_facts_parent_id_idx\` ON \`texts_pages_agro_pages_pages_eksport_facts\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_texnika_offers\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`v_uz\` text,
  	\`v_oz\` text,
  	\`v_ru\` text,
  	\`v_en\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_texnika_offers_order_idx\` ON \`texts_pages_agro_pages_pages_texnika_offers\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_texnika_offers_parent_id_idx\` ON \`texts_pages_agro_pages_pages_texnika_offers\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_texnika_groups_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`v_uz\` text,
  	\`v_oz\` text,
  	\`v_ru\` text,
  	\`v_en\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages_agro_pages_pages_texnika_groups\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_texnika_groups_items_order_idx\` ON \`texts_pages_agro_pages_pages_texnika_groups_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_texnika_groups_items_parent_id_idx\` ON \`texts_pages_agro_pages_pages_texnika_groups_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_texnika_groups\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`t_uz\` text,
  	\`t_oz\` text,
  	\`t_ru\` text,
  	\`t_en\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_texnika_groups_order_idx\` ON \`texts_pages_agro_pages_pages_texnika_groups\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_texnika_groups_parent_id_idx\` ON \`texts_pages_agro_pages_pages_texnika_groups\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_texnika_facts\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`k_uz\` text,
  	\`k_oz\` text,
  	\`k_ru\` text,
  	\`k_en\` text,
  	\`v_uz\` text,
  	\`v_oz\` text,
  	\`v_ru\` text,
  	\`v_en\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_texnika_facts_order_idx\` ON \`texts_pages_agro_pages_pages_texnika_facts\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_texnika_facts_parent_id_idx\` ON \`texts_pages_agro_pages_pages_texnika_facts\` (\`_parent_id\`);`)
  await db.run(sql`ALTER TABLE \`site_photos\` ADD \`agro_gardens_id\` integer REFERENCES media(id);`)
  await db.run(sql`ALTER TABLE \`site_photos\` ADD \`agro_irrigation_id\` integer REFERENCES media(id);`)
  await db.run(sql`ALTER TABLE \`site_photos\` ADD \`agro_export_id\` integer REFERENCES media(id);`)
  await db.run(sql`ALTER TABLE \`site_photos\` ADD \`agro_machinery_id\` integer REFERENCES media(id);`)
  await db.run(sql`CREATE INDEX \`site_photos_agro_gardens_idx\` ON \`site_photos\` (\`agro_gardens_id\`);`)
  await db.run(sql`CREATE INDEX \`site_photos_agro_irrigation_idx\` ON \`site_photos\` (\`agro_irrigation_id\`);`)
  await db.run(sql`CREATE INDEX \`site_photos_agro_export_idx\` ON \`site_photos\` (\`agro_export_id\`);`)
  await db.run(sql`CREATE INDEX \`site_photos_agro_machinery_idx\` ON \`site_photos\` (\`agro_machinery_id\`);`)
  await db.run(sql`ALTER TABLE \`home_blocks\` ADD \`agro\` integer DEFAULT true;`)
  await db.run(sql`ALTER TABLE \`home_blocks\` ADD \`agro_cta\` integer DEFAULT true;`)
  await db.run(sql`ALTER TABLE \`home_blocks\` ADD \`agro_offer\` integer DEFAULT true;`)
  await db.run(sql`ALTER TABLE \`home_blocks\` ADD \`agro_groups\` integer DEFAULT true;`)
  await db.run(sql`ALTER TABLE \`home_blocks\` ADD \`agro_other\` integer DEFAULT true;`)
  await db.run(sql`ALTER TABLE \`home_blocks\` ADD \`agro_page_cta\` integer DEFAULT true;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`nav_agro_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`nav_agro_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`nav_agro_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`nav_agro_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`meta_agro_title_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`meta_agro_title_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`meta_agro_title_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`meta_agro_title_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`meta_agro_desc_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`meta_agro_desc_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`meta_agro_desc_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`meta_agro_desc_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`agro_title_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`agro_title_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`agro_title_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`agro_title_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`agro_lead_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`agro_lead_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`agro_lead_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`agro_lead_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`agro_cta_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`agro_cta_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`agro_cta_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`agro_cta_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`numbers_directions_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`numbers_directions_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`numbers_directions_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`numbers_directions_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`numbers_directions_text_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`numbers_directions_text_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`numbers_directions_text_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`numbers_directions_text_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_h1_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_h1_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_h1_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_h1_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_lead_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_lead_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_lead_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_lead_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_more_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_more_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_more_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_more_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_offer_title_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_offer_title_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_offer_title_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_offer_title_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_facts_title_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_facts_title_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_facts_title_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_facts_title_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_photo_todo_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_photo_todo_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_photo_todo_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_photo_todo_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_other_title_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_other_title_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_other_title_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_other_title_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_cta_title_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_cta_title_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_cta_title_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_cta_title_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_cta_text_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_cta_text_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_cta_text_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_cta_text_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_tayyor_boglar_t_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_tayyor_boglar_t_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_tayyor_boglar_t_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_tayyor_boglar_t_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_tayyor_boglar_seo_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_tayyor_boglar_seo_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_tayyor_boglar_seo_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_tayyor_boglar_seo_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_tayyor_boglar_lead_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_tayyor_boglar_lead_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_tayyor_boglar_lead_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_tayyor_boglar_lead_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_tayyor_boglar_intro_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_tayyor_boglar_intro_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_tayyor_boglar_intro_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_tayyor_boglar_intro_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_sugorish_tizimi_t_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_sugorish_tizimi_t_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_sugorish_tizimi_t_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_sugorish_tizimi_t_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_sugorish_tizimi_seo_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_sugorish_tizimi_seo_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_sugorish_tizimi_seo_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_sugorish_tizimi_seo_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_sugorish_tizimi_lead_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_sugorish_tizimi_lead_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_sugorish_tizimi_lead_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_sugorish_tizimi_lead_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_sugorish_tizimi_intro_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_sugorish_tizimi_intro_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_sugorish_tizimi_intro_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_sugorish_tizimi_intro_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_eksport_t_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_eksport_t_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_eksport_t_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_eksport_t_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_eksport_seo_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_eksport_seo_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_eksport_seo_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_eksport_seo_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_eksport_lead_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_eksport_lead_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_eksport_lead_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_eksport_lead_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_eksport_intro_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_eksport_intro_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_eksport_intro_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_eksport_intro_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_texnika_t_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_texnika_t_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_texnika_t_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_texnika_t_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_texnika_seo_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_texnika_seo_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_texnika_seo_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_texnika_seo_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_texnika_lead_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_texnika_lead_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_texnika_lead_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_texnika_lead_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_texnika_intro_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_texnika_intro_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_texnika_intro_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`agro_pages_pages_texnika_intro_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_company\` ADD \`news_categories_agro_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_company\` ADD \`news_categories_agro_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_company\` ADD \`news_categories_agro_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_company\` ADD \`news_categories_agro_en\` text;`)
}
