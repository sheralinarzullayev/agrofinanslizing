import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`audit_log\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`user\` text,
  	\`action\` text,
  	\`section\` text,
  	\`title\` text,
  	\`changes\` text,
  	\`slug_ref\` text,
  	\`doc_id\` text,
  	\`summary\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`audit_log_user_idx\` ON \`audit_log\` (\`user\`);`)
  await db.run(sql`CREATE INDEX \`audit_log_action_idx\` ON \`audit_log\` (\`action\`);`)
  await db.run(sql`CREATE INDEX \`audit_log_section_idx\` ON \`audit_log\` (\`section\`);`)
  await db.run(sql`CREATE INDEX \`audit_log_updated_at_idx\` ON \`audit_log\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`audit_log_created_at_idx\` ON \`audit_log\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`texts_pages_glossary_items\` (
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
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`texts_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`texts_pages_glossary_items_order_idx\` ON \`texts_pages_glossary_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`texts_pages_glossary_items_parent_id_idx\` ON \`texts_pages_glossary_items\` (\`_parent_id\`);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`audit_log_id\` integer REFERENCES audit_log(id);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_audit_log_id_idx\` ON \`payload_locked_documents_rels\` (\`audit_log_id\`);`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`meta_glossary_title_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`meta_glossary_title_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`meta_glossary_title_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`meta_glossary_title_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`meta_glossary_desc_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`meta_glossary_desc_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`meta_glossary_desc_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_general\` ADD \`meta_glossary_desc_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`models_print_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`models_print_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`models_print_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`models_print_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`models_print_note_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`models_print_note_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`models_print_note_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_home\` ADD \`models_print_note_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`glossary_title_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`glossary_title_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`glossary_title_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`glossary_title_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`glossary_lead_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`glossary_lead_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`glossary_lead_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`glossary_lead_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`glossary_note_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`glossary_note_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`glossary_note_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`glossary_note_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`glossary_index_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`glossary_index_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`glossary_index_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`glossary_index_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`glossary_related_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`glossary_related_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`glossary_related_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` ADD \`glossary_related_en\` text;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`audit_log\`;`)
  await db.run(sql`DROP TABLE \`texts_pages_glossary_items\`;`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_payload_locked_documents_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`car_models_id\` integer,
  	\`promotions_id\` integer,
  	\`news_id\` integer,
  	\`vacancies_id\` integer,
  	\`documents_id\` integer,
  	\`shareholder_pages_id\` integer,
  	\`media_id\` integer,
  	\`files_id\` integer,
  	\`users_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_locked_documents\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`car_models_id\`) REFERENCES \`car_models\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`promotions_id\`) REFERENCES \`promotions\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`news_id\`) REFERENCES \`news\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`vacancies_id\`) REFERENCES \`vacancies\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`documents_id\`) REFERENCES \`documents\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`shareholder_pages_id\`) REFERENCES \`shareholder_pages\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`files_id\`) REFERENCES \`files\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_payload_locked_documents_rels\`("id", "order", "parent_id", "path", "car_models_id", "promotions_id", "news_id", "vacancies_id", "documents_id", "shareholder_pages_id", "media_id", "files_id", "users_id") SELECT "id", "order", "parent_id", "path", "car_models_id", "promotions_id", "news_id", "vacancies_id", "documents_id", "shareholder_pages_id", "media_id", "files_id", "users_id" FROM \`payload_locked_documents_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents_rels\`;`)
  await db.run(sql`ALTER TABLE \`__new_payload_locked_documents_rels\` RENAME TO \`payload_locked_documents_rels\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_order_idx\` ON \`payload_locked_documents_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_parent_idx\` ON \`payload_locked_documents_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_path_idx\` ON \`payload_locked_documents_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_car_models_id_idx\` ON \`payload_locked_documents_rels\` (\`car_models_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_promotions_id_idx\` ON \`payload_locked_documents_rels\` (\`promotions_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_news_id_idx\` ON \`payload_locked_documents_rels\` (\`news_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_vacancies_id_idx\` ON \`payload_locked_documents_rels\` (\`vacancies_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_documents_id_idx\` ON \`payload_locked_documents_rels\` (\`documents_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_shareholder_pages_id_idx\` ON \`payload_locked_documents_rels\` (\`shareholder_pages_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_media_id_idx\` ON \`payload_locked_documents_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_files_id_idx\` ON \`payload_locked_documents_rels\` (\`files_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_users_id_idx\` ON \`payload_locked_documents_rels\` (\`users_id\`);`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`meta_glossary_title_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`meta_glossary_title_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`meta_glossary_title_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`meta_glossary_title_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`meta_glossary_desc_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`meta_glossary_desc_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`meta_glossary_desc_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_general\` DROP COLUMN \`meta_glossary_desc_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`models_print_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`models_print_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`models_print_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`models_print_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`models_print_note_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`models_print_note_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`models_print_note_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_home\` DROP COLUMN \`models_print_note_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`glossary_title_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`glossary_title_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`glossary_title_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`glossary_title_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`glossary_lead_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`glossary_lead_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`glossary_lead_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`glossary_lead_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`glossary_note_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`glossary_note_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`glossary_note_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`glossary_note_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`glossary_index_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`glossary_index_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`glossary_index_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`glossary_index_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`glossary_related_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`glossary_related_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`glossary_related_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_pages\` DROP COLUMN \`glossary_related_en\`;`)
}
