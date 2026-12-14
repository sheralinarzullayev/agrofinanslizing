import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`fuel_compare\`;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`fuel_compare\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`km_per_month\` numeric DEFAULT 2000 NOT NULL,
  	\`petrol_liters_per100\` numeric DEFAULT 9 NOT NULL,
  	\`ev_kwh_per100\` numeric DEFAULT 16 NOT NULL,
  	\`petrol_price_per_liter\` numeric,
  	\`electricity_price_per_kwh\` numeric,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
}
