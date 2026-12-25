import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`org_structure_nodes_units_subunits\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title_uz\` text,
  	\`title_oz\` text,
  	\`title_ru\` text,
  	\`title_en\` text,
  	\`person\` text,
  	\`note_uz\` text,
  	\`note_oz\` text,
  	\`note_ru\` text,
  	\`note_en\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`org_structure_nodes_units\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`org_structure_nodes_units_subunits_order_idx\` ON \`org_structure_nodes_units_subunits\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`org_structure_nodes_units_subunits_parent_id_idx\` ON \`org_structure_nodes_units_subunits\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`org_structure_nodes_units\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title_uz\` text,
  	\`title_oz\` text,
  	\`title_ru\` text,
  	\`title_en\` text,
  	\`person\` text,
  	\`note_uz\` text,
  	\`note_oz\` text,
  	\`note_ru\` text,
  	\`note_en\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`org_structure_nodes\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`org_structure_nodes_units_order_idx\` ON \`org_structure_nodes_units\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`org_structure_nodes_units_parent_id_idx\` ON \`org_structure_nodes_units\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`org_structure_nodes\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`title_uz\` text,
  	\`title_oz\` text,
  	\`title_ru\` text,
  	\`title_en\` text,
  	\`person\` text,
  	\`note_uz\` text,
  	\`note_oz\` text,
  	\`note_ru\` text,
  	\`note_en\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`org_structure\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`org_structure_nodes_order_idx\` ON \`org_structure_nodes\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`org_structure_nodes_parent_id_idx\` ON \`org_structure_nodes\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`org_structure\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
  await db.run(sql`ALTER TABLE \`home_blocks\` ADD \`sh_dividends\` integer DEFAULT true;`)
  await db.run(sql`ALTER TABLE \`home_blocks\` ADD \`sh_org_chart\` integer DEFAULT true;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_org_title_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_org_title_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_org_title_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_org_title_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_org_expand_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_org_expand_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_org_expand_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_org_expand_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_org_collapse_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_org_collapse_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_org_collapse_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_org_collapse_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_org_units_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_org_units_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_org_units_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_org_units_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_ind_div_title_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_ind_div_title_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_ind_div_title_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_ind_div_title_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_ind_div_lead_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_ind_div_lead_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_ind_div_lead_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_ind_div_lead_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_ind_div_chart_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_ind_div_chart_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_ind_div_chart_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_ind_div_chart_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_ind_div_unit_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_ind_div_unit_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_ind_div_unit_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_ind_div_unit_en\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_ind_div_note_uz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_ind_div_note_oz\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_ind_div_note_ru\` text;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` ADD \`sh_ind_div_note_en\` text;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`org_structure_nodes_units_subunits\`;`)
  await db.run(sql`DROP TABLE \`org_structure_nodes_units\`;`)
  await db.run(sql`DROP TABLE \`org_structure_nodes\`;`)
  await db.run(sql`DROP TABLE \`org_structure\`;`)
  await db.run(sql`ALTER TABLE \`home_blocks\` DROP COLUMN \`sh_dividends\`;`)
  await db.run(sql`ALTER TABLE \`home_blocks\` DROP COLUMN \`sh_org_chart\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_org_title_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_org_title_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_org_title_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_org_title_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_org_expand_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_org_expand_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_org_expand_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_org_expand_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_org_collapse_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_org_collapse_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_org_collapse_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_org_collapse_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_org_units_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_org_units_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_org_units_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_org_units_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_ind_div_title_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_ind_div_title_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_ind_div_title_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_ind_div_title_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_ind_div_lead_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_ind_div_lead_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_ind_div_lead_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_ind_div_lead_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_ind_div_chart_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_ind_div_chart_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_ind_div_chart_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_ind_div_chart_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_ind_div_unit_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_ind_div_unit_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_ind_div_unit_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_ind_div_unit_en\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_ind_div_note_uz\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_ind_div_note_oz\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_ind_div_note_ru\`;`)
  await db.run(sql`ALTER TABLE \`texts_shareholders\` DROP COLUMN \`sh_ind_div_note_en\`;`)
}
