import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`site_photos\` ADD \`drive_car_id\` integer REFERENCES media(id);`)
  await db.run(sql`CREATE INDEX \`site_photos_drive_car_idx\` ON \`site_photos\` (\`drive_car_id\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_site_photos\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`hero_id\` integer,
  	\`about_id\` integer,
  	\`agro_gardens_id\` integer,
  	\`agro_irrigation_id\` integer,
  	\`agro_export_id\` integer,
  	\`agro_machinery_id\` integer,
  	\`og_id\` integer,
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`hero_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`about_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`agro_gardens_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`agro_irrigation_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`agro_export_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`agro_machinery_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`og_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`INSERT INTO \`__new_site_photos\`("id", "hero_id", "about_id", "agro_gardens_id", "agro_irrigation_id", "agro_export_id", "agro_machinery_id", "og_id", "updated_at", "created_at") SELECT "id", "hero_id", "about_id", "agro_gardens_id", "agro_irrigation_id", "agro_export_id", "agro_machinery_id", "og_id", "updated_at", "created_at" FROM \`site_photos\`;`)
  await db.run(sql`DROP TABLE \`site_photos\`;`)
  await db.run(sql`ALTER TABLE \`__new_site_photos\` RENAME TO \`site_photos\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`site_photos_hero_idx\` ON \`site_photos\` (\`hero_id\`);`)
  await db.run(sql`CREATE INDEX \`site_photos_about_idx\` ON \`site_photos\` (\`about_id\`);`)
  await db.run(sql`CREATE INDEX \`site_photos_agro_gardens_idx\` ON \`site_photos\` (\`agro_gardens_id\`);`)
  await db.run(sql`CREATE INDEX \`site_photos_agro_irrigation_idx\` ON \`site_photos\` (\`agro_irrigation_id\`);`)
  await db.run(sql`CREATE INDEX \`site_photos_agro_export_idx\` ON \`site_photos\` (\`agro_export_id\`);`)
  await db.run(sql`CREATE INDEX \`site_photos_agro_machinery_idx\` ON \`site_photos\` (\`agro_machinery_id\`);`)
  await db.run(sql`CREATE INDEX \`site_photos_og_idx\` ON \`site_photos\` (\`og_id\`);`)
}
