import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`company_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`files_id\` integer,
  	\`media_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`company\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`files_id\`) REFERENCES \`files\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`company_rels_order_idx\` ON \`company_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`company_rels_parent_idx\` ON \`company_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`company_rels_path_idx\` ON \`company_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`company_rels_files_id_idx\` ON \`company_rels\` (\`files_id\`);`)
  await db.run(sql`CREATE INDEX \`company_rels_media_id_idx\` ON \`company_rels\` (\`media_id\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`company_rels\`;`)
}
