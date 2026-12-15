import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_documents\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title_uz\` text,
  	\`title_oz\` text,
  	\`title_ru\` text,
  	\`title_en\` text,
  	\`title_admin\` text,
  	\`section\` text NOT NULL,
  	\`doc_type\` text NOT NULL,
  	\`year\` numeric NOT NULL,
  	\`period\` text,
  	\`published_at\` text NOT NULL,
  	\`file_id\` integer,
  	\`external_url\` text,
  	\`hidden\` integer DEFAULT false,
  	\`source\` text DEFAULT 'manual',
  	\`openinfo_key\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	FOREIGN KEY (\`file_id\`) REFERENCES \`files\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`INSERT INTO \`__new_documents\`("id", "title_uz", "title_oz", "title_ru", "title_en", "title_admin", "section", "doc_type", "year", "period", "published_at", "file_id", "external_url", "hidden", "source", "openinfo_key", "updated_at", "created_at") SELECT "id", "title_uz", "title_oz", "title_ru", "title_en", "title_admin", "section", "doc_type", "year", "period", "published_at", "file_id", NULL, 0, 'manual', NULL, "updated_at", "created_at" FROM \`documents\`;`)
  await db.run(sql`DROP TABLE \`documents\`;`)
  await db.run(sql`ALTER TABLE \`__new_documents\` RENAME TO \`documents\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`documents_file_idx\` ON \`documents\` (\`file_id\`);`)
  await db.run(sql`CREATE INDEX \`documents_source_idx\` ON \`documents\` (\`source\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`documents_openinfo_key_idx\` ON \`documents\` (\`openinfo_key\`);`)
  await db.run(sql`CREATE INDEX \`documents_updated_at_idx\` ON \`documents\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`documents_created_at_idx\` ON \`documents\` (\`created_at\`);`)
  // Qo‘lda yuklangan hisobot va faktlar endi openinfo.uz’dan avtomatik keladi — takrorlanmasligi uchun saytda yashiriladi
  // (o‘chirilmaydi; admin panelda “Saytda ko‘rsatilmasin” belgisini olib, qayta yoqish mumkin)
  await db.run(sql`UPDATE \`documents\` SET \`hidden\` = 1 WHERE \`source\` = 'manual' AND \`section\` IN ('muhim-faktlar', 'moliyaviy-hisobotlar', 'affillangan-shaxslar') AND \`doc_type\` IN ('fact', 'annual', 'quarterly');`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_documents\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title_uz\` text,
  	\`title_oz\` text,
  	\`title_ru\` text,
  	\`title_en\` text,
  	\`title_admin\` text,
  	\`section\` text NOT NULL,
  	\`doc_type\` text NOT NULL,
  	\`year\` numeric NOT NULL,
  	\`period\` text,
  	\`published_at\` text NOT NULL,
  	\`file_id\` integer NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	FOREIGN KEY (\`file_id\`) REFERENCES \`files\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`INSERT INTO \`__new_documents\`("id", "title_uz", "title_oz", "title_ru", "title_en", "title_admin", "section", "doc_type", "year", "period", "published_at", "file_id", "updated_at", "created_at") SELECT "id", "title_uz", "title_oz", "title_ru", "title_en", "title_admin", "section", "doc_type", "year", "period", "published_at", "file_id", "updated_at", "created_at" FROM \`documents\`;`)
  await db.run(sql`DROP TABLE \`documents\`;`)
  await db.run(sql`ALTER TABLE \`__new_documents\` RENAME TO \`documents\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`documents_file_idx\` ON \`documents\` (\`file_id\`);`)
  await db.run(sql`CREATE INDEX \`documents_updated_at_idx\` ON \`documents\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`documents_created_at_idx\` ON \`documents\` (\`created_at\`);`)
}
