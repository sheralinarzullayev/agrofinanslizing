import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`texts_general\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`CREATE TABLE \`texts_general_locales\` (
  	\`common_skip\` text,
  	\`common_call\` text,
  	\`common_telegram\` text,
  	\`common_shareholders\` text,
  	\`common_menu\` text,
  	\`common_close\` text,
  	\`common_more\` text,
  	\`common_price_from\` text,
  	\`common_sum\` text,
  	\`common_months\` text,
  	\`common_home\` text,
  	\`common_all_models\` text,
  	\`common_language\` text,
  	\`common_breadcrumbs\` text,
  	\`common_stock\` text,
  	\`common_order\` text,
  	\`nav_home\` text,
  	\`nav_cars\` text,
  	\`nav_conditions\` text,
  	\`nav_promo\` text,
  	\`nav_agro\` text,
  	\`nav_company\` text,
  	\`nav_about\` text,
  	\`nav_news\` text,
  	\`nav_vacancies\` text,
  	\`nav_contact\` text,
  	\`footer_about\` text,
  	\`footer_menu\` text,
  	\`footer_contacts\` text,
  	\`footer_requisites\` text,
  	\`footer_inn\` text,
  	\`footer_bank\` text,
  	\`footer_license\` text,
  	\`footer_privacy\` text,
  	\`footer_rights\` text,
  	\`footer_social\` text,
  	\`cookies_text\` text,
  	\`cookies_accept\` text,
  	\`cookies_decline\` text,
  	\`units_km\` text,
  	\`units_kmh\` text,
  	\`units_kwh\` text,
  	\`units_kw\` text,
  	\`units_hp\` text,
  	\`units_s\` text,
  	\`units_mm\` text,
  	\`units_min\` text,
  	\`units_h\` text,
  	\`not_found_title\` text,
  	\`not_found_text\` text,
  	\`not_found_home\` text,
  	\`meta_site_name\` text,
  	\`meta_home_title\` text,
  	\`meta_home_desc\` text,
  	\`meta_catalog_title\` text,
  	\`meta_catalog_desc\` text,
  	\`meta_model_title\` text,
  	\`meta_model_desc\` text,
  	\`meta_conditions_title\` text,
  	\`meta_conditions_desc\` text,
  	\`meta_promo_title\` text,
  	\`meta_promo_desc\` text,
  	\`meta_contact_title\` text,
  	\`meta_contact_desc\` text,
  	\`meta_privacy_title\` text,
  	\`meta_privacy_desc\` text,
  	\`meta_agro_title\` text,
  	\`meta_agro_desc\` text,
  	\`meta_about_title\` text,
  	\`meta_about_desc\` text,
  	\`meta_news_title\` text,
  	\`meta_news_desc\` text,
  	\`meta_news_cat_title\` text,
  	\`meta_news_cat_desc\` text,
  	\`meta_vacancies_title\` text,
  	\`meta_vacancies_desc\` text,
  	\`meta_archive_title\` text,
  	\`meta_archive_desc\` text,
  	\`meta_sh_title\` text,
  	\`meta_sh_desc\` text,
  	\`meta_sh_section_title\` text,
  	\`meta_sh_lib_title\` text,
  	\`meta_sh_lib_desc\` text,
  	\`meta_not_found_title\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_general\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`texts_general_locales_locale_parent_id_unique\` ON \`texts_general_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_general_locales_parent_id_idx\` ON \`texts_general_locales\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`texts_home_benefits_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`t\` text,
  	\`d\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_home\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_home_benefits_items_order_idx\` ON \`texts_home_benefits_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_home_benefits_items_parent_id_idx\` ON \`texts_home_benefits_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_home_benefits_items_locale_idx\` ON \`texts_home_benefits_items\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_home_steps_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`t\` text,
  	\`d\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_home\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_home_steps_items_order_idx\` ON \`texts_home_steps_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_home_steps_items_parent_id_idx\` ON \`texts_home_steps_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_home_steps_items_locale_idx\` ON \`texts_home_steps_items\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_home_audience_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`t\` text,
  	\`d\` text,
  	\`cta\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_home\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_home_audience_items_order_idx\` ON \`texts_home_audience_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_home_audience_items_parent_id_idx\` ON \`texts_home_audience_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_home_audience_items_locale_idx\` ON \`texts_home_audience_items\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_home_agro_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`t\` text,
  	\`d\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_home\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_home_agro_items_order_idx\` ON \`texts_home_agro_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_home_agro_items_parent_id_idx\` ON \`texts_home_agro_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_home_agro_items_locale_idx\` ON \`texts_home_agro_items\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_home_faq_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`q\` text,
  	\`a\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_home\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_home_faq_items_order_idx\` ON \`texts_home_faq_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_home_faq_items_parent_id_idx\` ON \`texts_home_faq_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_home_faq_items_locale_idx\` ON \`texts_home_faq_items\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_home_promo_agencies\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`t\` text,
  	\`d\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_home\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_home_promo_agencies_order_idx\` ON \`texts_home_promo_agencies\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_home_promo_agencies_parent_id_idx\` ON \`texts_home_promo_agencies\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_home_promo_agencies_locale_idx\` ON \`texts_home_promo_agencies\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_home_promo_conditions\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`v\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_home\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_home_promo_conditions_order_idx\` ON \`texts_home_promo_conditions\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_home_promo_conditions_parent_id_idx\` ON \`texts_home_promo_conditions\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_home_promo_conditions_locale_idx\` ON \`texts_home_promo_conditions\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_home\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`CREATE TABLE \`texts_home_locales\` (
  	\`hero_eyebrow\` text,
  	\`hero_title\` text,
  	\`hero_lead\` text,
  	\`hero_cta_models\` text,
  	\`hero_img_alt\` text,
  	\`benefits_title\` text,
  	\`steps_title\` text,
  	\`audience_title\` text,
  	\`agro_title\` text,
  	\`agro_lead\` text,
  	\`agro_cta\` text,
  	\`numbers_title\` text,
  	\`numbers_since\` text,
  	\`numbers_since_text\` text,
  	\`numbers_directions\` text,
  	\`numbers_directions_text\` text,
  	\`numbers_todo\` text,
  	\`faq_title\` text,
  	\`bottom_cta_title\` text,
  	\`bottom_cta_text\` text,
  	\`models_title\` text,
  	\`models_subtitle\` text,
  	\`models_to_catalog\` text,
  	\`models_h1\` text,
  	\`models_lead\` text,
  	\`models_filters\` text,
  	\`models_brand\` text,
  	\`models_any\` text,
  	\`models_price_max\` text,
  	\`models_range_min\` text,
  	\`models_seats\` text,
  	\`models_body\` text,
  	\`models_body_types_sedan\` text,
  	\`models_body_types_crossover\` text,
  	\`models_body_types_suv\` text,
  	\`models_sort\` text,
  	\`models_sort_opts_popular\` text,
  	\`models_sort_opts_range_desc\` text,
  	\`models_sort_opts_price_asc\` text,
  	\`models_sort_opts_power_desc\` text,
  	\`models_reset\` text,
  	\`models_empty\` text,
  	\`models_found\` text,
  	\`models_specs_title\` text,
  	\`models_gallery_title\` text,
  	\`models_photo_todo\` text,
  	\`models_spec_year\` text,
  	\`models_spec_range\` text,
  	\`models_spec_top_speed\` text,
  	\`models_spec_battery\` text,
  	\`models_spec_power\` text,
  	\`models_spec_accel\` text,
  	\`models_spec_seats\` text,
  	\`models_spec_dims\` text,
  	\`models_spec_charge_normal\` text,
  	\`models_spec_charge_fast\` text,
  	\`models_spec_body\` text,
  	\`models_spec_availability\` text,
  	\`promo_badge\` text,
  	\`promo_banner_title\` text,
  	\`promo_banner_text\` text,
  	\`promo_days_left\` text,
  	\`promo_until\` text,
  	\`promo_ended\` text,
  	\`promo_ended_text\` text,
  	\`promo_h1\` text,
  	\`promo_lead\` text,
  	\`promo_who_title\` text,
  	\`promo_models_title\` text,
  	\`promo_conditions_title\` text,
  	\`promo_verify_title\` text,
  	\`promo_verify_text\` text,
  	\`promo_archive\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_home\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`texts_home_locales_locale_parent_id_unique\` ON \`texts_home_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_home_locales_parent_id_idx\` ON \`texts_home_locales\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_conditions_individual_docs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`v\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_conditions_individual_docs_order_idx\` ON \`texts_pages_conditions_individual_docs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_conditions_individual_docs_parent_id_idx\` ON \`texts_pages_conditions_individual_docs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_conditions_individual_docs_locale_idx\` ON \`texts_pages_conditions_individual_docs\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_conditions_legal_docs\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`v\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_conditions_legal_docs_order_idx\` ON \`texts_pages_conditions_legal_docs\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_conditions_legal_docs_parent_id_idx\` ON \`texts_pages_conditions_legal_docs\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_conditions_legal_docs_locale_idx\` ON \`texts_pages_conditions_legal_docs\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_tayyor_boglar_offers\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`v\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_tayyor_boglar_offers_order_idx\` ON \`texts_pages_agro_pages_pages_tayyor_boglar_offers\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_tayyor_boglar_offers_parent_id_idx\` ON \`texts_pages_agro_pages_pages_tayyor_boglar_offers\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_tayyor_boglar_offers_locale_idx\` ON \`texts_pages_agro_pages_pages_tayyor_boglar_offers\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_tayyor_boglar_groups_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`v\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages_agro_pages_pages_tayyor_boglar_groups\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_tayyor_boglar_groups_items_order_idx\` ON \`texts_pages_agro_pages_pages_tayyor_boglar_groups_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_tayyor_boglar_groups_items_parent_id_idx\` ON \`texts_pages_agro_pages_pages_tayyor_boglar_groups_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_tayyor_boglar_groups_items_locale_idx\` ON \`texts_pages_agro_pages_pages_tayyor_boglar_groups_items\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_tayyor_boglar_groups\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`t\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_tayyor_boglar_groups_order_idx\` ON \`texts_pages_agro_pages_pages_tayyor_boglar_groups\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_tayyor_boglar_groups_parent_id_idx\` ON \`texts_pages_agro_pages_pages_tayyor_boglar_groups\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_tayyor_boglar_groups_locale_idx\` ON \`texts_pages_agro_pages_pages_tayyor_boglar_groups\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_tayyor_boglar_facts\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`k\` text,
  	\`v\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_tayyor_boglar_facts_order_idx\` ON \`texts_pages_agro_pages_pages_tayyor_boglar_facts\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_tayyor_boglar_facts_parent_id_idx\` ON \`texts_pages_agro_pages_pages_tayyor_boglar_facts\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_tayyor_boglar_facts_locale_idx\` ON \`texts_pages_agro_pages_pages_tayyor_boglar_facts\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_sugorish_tizimi_offers\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`v\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_sugorish_tizimi_offers_order_idx\` ON \`texts_pages_agro_pages_pages_sugorish_tizimi_offers\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_sugorish_tizimi_offers_parent_id_idx\` ON \`texts_pages_agro_pages_pages_sugorish_tizimi_offers\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_sugorish_tizimi_offers_locale_idx\` ON \`texts_pages_agro_pages_pages_sugorish_tizimi_offers\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_sugorish_tizimi_groups_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`v\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages_agro_pages_pages_sugorish_tizimi_groups\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_sugorish_tizimi_groups_items_order_idx\` ON \`texts_pages_agro_pages_pages_sugorish_tizimi_groups_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_sugorish_tizimi_groups_items_parent_id_idx\` ON \`texts_pages_agro_pages_pages_sugorish_tizimi_groups_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_sugorish_tizimi_groups_items_locale_idx\` ON \`texts_pages_agro_pages_pages_sugorish_tizimi_groups_items\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_sugorish_tizimi_groups\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`t\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_sugorish_tizimi_groups_order_idx\` ON \`texts_pages_agro_pages_pages_sugorish_tizimi_groups\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_sugorish_tizimi_groups_parent_id_idx\` ON \`texts_pages_agro_pages_pages_sugorish_tizimi_groups\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_sugorish_tizimi_groups_locale_idx\` ON \`texts_pages_agro_pages_pages_sugorish_tizimi_groups\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_sugorish_tizimi_facts\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`k\` text,
  	\`v\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_sugorish_tizimi_facts_order_idx\` ON \`texts_pages_agro_pages_pages_sugorish_tizimi_facts\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_sugorish_tizimi_facts_parent_id_idx\` ON \`texts_pages_agro_pages_pages_sugorish_tizimi_facts\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_sugorish_tizimi_facts_locale_idx\` ON \`texts_pages_agro_pages_pages_sugorish_tizimi_facts\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_eksport_offers\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`v\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_eksport_offers_order_idx\` ON \`texts_pages_agro_pages_pages_eksport_offers\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_eksport_offers_parent_id_idx\` ON \`texts_pages_agro_pages_pages_eksport_offers\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_eksport_offers_locale_idx\` ON \`texts_pages_agro_pages_pages_eksport_offers\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_eksport_groups_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`v\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages_agro_pages_pages_eksport_groups\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_eksport_groups_items_order_idx\` ON \`texts_pages_agro_pages_pages_eksport_groups_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_eksport_groups_items_parent_id_idx\` ON \`texts_pages_agro_pages_pages_eksport_groups_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_eksport_groups_items_locale_idx\` ON \`texts_pages_agro_pages_pages_eksport_groups_items\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_eksport_groups\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`t\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_eksport_groups_order_idx\` ON \`texts_pages_agro_pages_pages_eksport_groups\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_eksport_groups_parent_id_idx\` ON \`texts_pages_agro_pages_pages_eksport_groups\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_eksport_groups_locale_idx\` ON \`texts_pages_agro_pages_pages_eksport_groups\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_eksport_facts\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`k\` text,
  	\`v\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_eksport_facts_order_idx\` ON \`texts_pages_agro_pages_pages_eksport_facts\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_eksport_facts_parent_id_idx\` ON \`texts_pages_agro_pages_pages_eksport_facts\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_eksport_facts_locale_idx\` ON \`texts_pages_agro_pages_pages_eksport_facts\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_texnika_offers\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`v\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_texnika_offers_order_idx\` ON \`texts_pages_agro_pages_pages_texnika_offers\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_texnika_offers_parent_id_idx\` ON \`texts_pages_agro_pages_pages_texnika_offers\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_texnika_offers_locale_idx\` ON \`texts_pages_agro_pages_pages_texnika_offers\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_texnika_groups_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`v\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages_agro_pages_pages_texnika_groups\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_texnika_groups_items_order_idx\` ON \`texts_pages_agro_pages_pages_texnika_groups_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_texnika_groups_items_parent_id_idx\` ON \`texts_pages_agro_pages_pages_texnika_groups_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_texnika_groups_items_locale_idx\` ON \`texts_pages_agro_pages_pages_texnika_groups_items\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_texnika_groups\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`t\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_texnika_groups_order_idx\` ON \`texts_pages_agro_pages_pages_texnika_groups\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_texnika_groups_parent_id_idx\` ON \`texts_pages_agro_pages_pages_texnika_groups\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_texnika_groups_locale_idx\` ON \`texts_pages_agro_pages_pages_texnika_groups\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_agro_pages_pages_texnika_facts\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`k\` text,
  	\`v\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_texnika_facts_order_idx\` ON \`texts_pages_agro_pages_pages_texnika_facts\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_texnika_facts_parent_id_idx\` ON \`texts_pages_agro_pages_pages_texnika_facts\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_agro_pages_pages_texnika_facts_locale_idx\` ON \`texts_pages_agro_pages_pages_texnika_facts\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_privacy_sections\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`t\` text,
  	\`p\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_privacy_sections_order_idx\` ON \`texts_pages_privacy_sections\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_privacy_sections_parent_id_idx\` ON \`texts_pages_privacy_sections\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_privacy_sections_locale_idx\` ON \`texts_pages_privacy_sections\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`CREATE TABLE \`texts_pages_locales\` (
  	\`conditions_h1\` text,
  	\`conditions_lead\` text,
  	\`conditions_what_title\` text,
  	\`conditions_what_text\` text,
  	\`conditions_table_title\` text,
  	\`conditions_rows_down\` text,
  	\`conditions_rows_term\` text,
  	\`conditions_rows_currency\` text,
  	\`conditions_rows_insurance\` text,
  	\`conditions_rows_early\` text,
  	\`conditions_values_down\` text,
  	\`conditions_values_term\` text,
  	\`conditions_values_currency\` text,
  	\`conditions_values_gov\` text,
  	\`conditions_individual_title\` text,
  	\`conditions_legal_title\` text,
  	\`conditions_stages_title\` text,
  	\`conditions_review_term\` text,
  	\`conditions_early_title\` text,
  	\`conditions_installment_title\` text,
  	\`conditions_installment_text\` text,
  	\`conditions_contract_title\` text,
  	\`conditions_contract_todo\` text,
  	\`conditions_legal_h\` text,
  	\`conditions_legal_text\` text,
  	\`contact_h1\` text,
  	\`contact_lead\` text,
  	\`contact_phone\` text,
  	\`contact_email\` text,
  	\`contact_address\` text,
  	\`contact_hours\` text,
  	\`contact_telegram\` text,
  	\`contact_city\` text,
  	\`contact_open_map\` text,
  	\`contact_map_title\` text,
  	\`contact_managers_title\` text,
  	\`contact_managers_todo\` text,
  	\`agro_pages_h1\` text,
  	\`agro_pages_lead\` text,
  	\`agro_pages_more\` text,
  	\`agro_pages_offer_title\` text,
  	\`agro_pages_facts_title\` text,
  	\`agro_pages_photo_todo\` text,
  	\`agro_pages_other_title\` text,
  	\`agro_pages_cta_title\` text,
  	\`agro_pages_cta_text\` text,
  	\`agro_pages_pages_tayyor_boglar_t\` text,
  	\`agro_pages_pages_tayyor_boglar_seo\` text,
  	\`agro_pages_pages_tayyor_boglar_lead\` text,
  	\`agro_pages_pages_tayyor_boglar_intro\` text,
  	\`agro_pages_pages_sugorish_tizimi_t\` text,
  	\`agro_pages_pages_sugorish_tizimi_seo\` text,
  	\`agro_pages_pages_sugorish_tizimi_lead\` text,
  	\`agro_pages_pages_sugorish_tizimi_intro\` text,
  	\`agro_pages_pages_eksport_t\` text,
  	\`agro_pages_pages_eksport_seo\` text,
  	\`agro_pages_pages_eksport_lead\` text,
  	\`agro_pages_pages_eksport_intro\` text,
  	\`agro_pages_pages_texnika_t\` text,
  	\`agro_pages_pages_texnika_seo\` text,
  	\`agro_pages_pages_texnika_lead\` text,
  	\`agro_pages_pages_texnika_intro\` text,
  	\`privacy_h1\` text,
  	\`privacy_updated\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`texts_pages_locales_locale_parent_id_unique\` ON \`texts_pages_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_locales_parent_id_idx\` ON \`texts_pages_locales\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`texts_company_about_timeline\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`date\` text,
  	\`t\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_company\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_company_about_timeline_order_idx\` ON \`texts_company_about_timeline\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_company_about_timeline_parent_id_idx\` ON \`texts_company_about_timeline\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_company_about_timeline_locale_idx\` ON \`texts_company_about_timeline\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_company_about_activities\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`v\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_company\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_company_about_activities_order_idx\` ON \`texts_company_about_activities\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_company_about_activities_parent_id_idx\` ON \`texts_company_about_activities\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_company_about_activities_locale_idx\` ON \`texts_company_about_activities\` (\`_locale\`);`)
  await db.run(sql`CREATE TABLE \`texts_company\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`CREATE TABLE \`texts_company_locales\` (
  	\`about_h1\` text,
  	\`about_lead\` text,
  	\`about_intro\` text,
  	\`about_timeline_title\` text,
  	\`about_activities_title\` text,
  	\`about_mission_title\` text,
  	\`about_mission\` text,
  	\`about_leadership_title\` text,
  	\`about_leadership\` text,
  	\`about_partners_title\` text,
  	\`about_partners\` text,
  	\`about_requisites_title\` text,
  	\`about_full_name\` text,
  	\`about_full_name_value\` text,
  	\`about_more_title\` text,
  	\`news_h1\` text,
  	\`news_lead\` text,
  	\`news_all\` text,
  	\`news_categories_company\` text,
  	\`news_categories_cars\` text,
  	\`news_categories_promo\` text,
  	\`news_categories_agro\` text,
  	\`news_filter\` text,
  	\`news_empty\` text,
  	\`news_read\` text,
  	\`news_back\` text,
  	\`news_related\` text,
  	\`news_latest_title\` text,
  	\`news_page\` text,
  	\`news_prev\` text,
  	\`news_next\` text,
  	\`vac_h1\` text,
  	\`vac_lead\` text,
  	\`vac_empty\` text,
  	\`vac_details\` text,
  	\`vac_resume_title\` text,
  	\`vac_resume_text\` text,
  	\`vac_resume_subject\` text,
  	\`vac_email_missing\` text,
  	\`archive_h1\` text,
  	\`archive_lead\` text,
  	\`archive_empty\` text,
  	\`archive_period\` text,
  	\`archive_down\` text,
  	\`archive_models\` text,
  	\`archive_link\` text,
  	\`archive_current\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_company\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`texts_company_locales_locale_parent_id_unique\` ON \`texts_company_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_company_locales_parent_id_idx\` ON \`texts_company_locales\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`texts_shareholders\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`CREATE TABLE \`texts_shareholders_locales\` (
  	\`sh_h1\` text,
  	\`sh_lead\` text,
  	\`sh_legal\` text,
  	\`sh_openinfo\` text,
  	\`sh_openinfo_missing\` text,
  	\`sh_menu\` text,
  	\`sh_sections_title\` text,
  	\`sh_latest_title\` text,
  	\`sh_library\` text,
  	\`sh_library_desc\` text,
  	\`sh_open_library\` text,
  	\`sh_contact_title\` text,
  	\`sh_contact_text\` text,
  	\`sh_docs_title\` text,
  	\`sh_no_docs\` text,
  	\`sh_no_text\` text,
  	\`sh_in_library\` text,
  	\`sh_download\` text,
  	\`sh_published\` text,
  	\`sh_kb\` text,
  	\`sh_mb\` text,
  	\`sh_search\` text,
  	\`sh_year\` text,
  	\`sh_type\` text,
  	\`sh_section\` text,
  	\`sh_all\` text,
  	\`sh_reset\` text,
  	\`sh_found\` text,
  	\`sh_none\` text,
  	\`sh_types_annual\` text,
  	\`sh_types_quarterly\` text,
  	\`sh_types_audit\` text,
  	\`sh_types_fact\` text,
  	\`sh_types_meeting_notice\` text,
  	\`sh_types_minutes\` text,
  	\`sh_types_charter\` text,
  	\`sh_types_other\` text,
  	\`sh_periods_year\` text,
  	\`sh_periods_q1\` text,
  	\`sh_periods_q2\` text,
  	\`sh_periods_q3\` text,
  	\`sh_periods_q4\` text,
  	\`sh_sections_jamiyat_boshqaruvi_t\` text,
  	\`sh_sections_jamiyat_boshqaruvi_d\` text,
  	\`sh_sections_kuzatuv_kengashi_t\` text,
  	\`sh_sections_kuzatuv_kengashi_d\` text,
  	\`sh_sections_taftish_komissiyasi_t\` text,
  	\`sh_sections_taftish_komissiyasi_d\` text,
  	\`sh_sections_nizomlar_t\` text,
  	\`sh_sections_nizomlar_d\` text,
  	\`sh_sections_tashkiliy_tuzilma_t\` text,
  	\`sh_sections_tashkiliy_tuzilma_d\` text,
  	\`sh_sections_muhim_faktlar_t\` text,
  	\`sh_sections_muhim_faktlar_d\` text,
  	\`sh_sections_moliyaviy_hisobotlar_t\` text,
  	\`sh_sections_moliyaviy_hisobotlar_d\` text,
  	\`sh_sections_audit_xulosalari_t\` text,
  	\`sh_sections_audit_xulosalari_d\` text,
  	\`sh_sections_umumiy_yigilish_elonlari_t\` text,
  	\`sh_sections_umumiy_yigilish_elonlari_d\` text,
  	\`sh_sections_umumiy_yigilish_bayonnomalari_t\` text,
  	\`sh_sections_umumiy_yigilish_bayonnomalari_d\` text,
  	\`sh_sections_affillangan_shaxslar_t\` text,
  	\`sh_sections_affillangan_shaxslar_d\` text,
  	\`sh_sections_dividendlar_t\` text,
  	\`sh_sections_dividendlar_d\` text,
  	\`sh_sections_biznes_reja_t\` text,
  	\`sh_sections_biznes_reja_d\` text,
  	\`sh_sections_tanlovlar_va_tenderlar_t\` text,
  	\`sh_sections_tanlovlar_va_tenderlar_d\` text,
  	\`sh_sections_aksiyalar_bilan_ishlash_t\` text,
  	\`sh_sections_aksiyalar_bilan_ishlash_d\` text,
  	\`sh_sections_boshqa_elonlar_t\` text,
  	\`sh_sections_boshqa_elonlar_d\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_locale\` text NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_shareholders\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`texts_shareholders_locales_locale_parent_id_unique\` ON \`texts_shareholders_locales\` (\`_locale\`,\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`texts_shareholders_locales_parent_id_idx\` ON \`texts_shareholders_locales\` (\`_parent_id\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`texts_general\`;`)
  await db.run(sql`DROP TABLE \`texts_general_locales\`;`)
  await db.run(sql`DROP TABLE \`texts_home_benefits_items\`;`)
  await db.run(sql`DROP TABLE \`texts_home_steps_items\`;`)
  await db.run(sql`DROP TABLE \`texts_home_audience_items\`;`)
  await db.run(sql`DROP TABLE \`texts_home_agro_items\`;`)
  await db.run(sql`DROP TABLE \`texts_home_faq_items\`;`)
  await db.run(sql`DROP TABLE \`texts_home_promo_agencies\`;`)
  await db.run(sql`DROP TABLE \`texts_home_promo_conditions\`;`)
  await db.run(sql`DROP TABLE \`texts_home\`;`)
  await db.run(sql`DROP TABLE \`texts_home_locales\`;`)
  await db.run(sql`DROP TABLE \`texts_pages_conditions_individual_docs\`;`)
  await db.run(sql`DROP TABLE \`texts_pages_conditions_legal_docs\`;`)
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
  await db.run(sql`DROP TABLE \`texts_pages_privacy_sections\`;`)
  await db.run(sql`DROP TABLE \`texts_pages\`;`)
  await db.run(sql`DROP TABLE \`texts_pages_locales\`;`)
  await db.run(sql`DROP TABLE \`texts_company_about_timeline\`;`)
  await db.run(sql`DROP TABLE \`texts_company_about_activities\`;`)
  await db.run(sql`DROP TABLE \`texts_company\`;`)
  await db.run(sql`DROP TABLE \`texts_company_locales\`;`)
  await db.run(sql`DROP TABLE \`texts_shareholders\`;`)
  await db.run(sql`DROP TABLE \`texts_shareholders_locales\`;`)
}
