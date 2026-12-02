// Applies SQL migrations + seed to the Supabase Postgres database.
// Usage: SUPABASE_DB_URL=... npx tsx scripts/apply-migrations.ts
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import pg from 'pg';

async function main() {
  const url = process.env.SUPABASE_DB_URL;
  if (!url) throw new Error('SUPABASE_DB_URL is not set.');
  const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
  await client.connect();
  const files = [
    'supabase/migrations/0001_core_schema.sql',
    'supabase/seed/initial-radar-content.sql',
  ];
  for (const file of files) {
    const sql = readFileSync(join(process.cwd(), file), 'utf8');
    process.stdout.write(`Applying ${file}...\n`);
    try {
      await client.query(sql);
      process.stdout.write(`  ok\n`);
    } catch (cause) {
      // Idempotent migrations: skip already-existing objects on re-runs.
      const message = cause instanceof Error ? cause.message : String(cause);
      if (/already exists/i.test(message)) {
        process.stdout.write(`  skipped (already exists)\n`);
        continue;
      }
      throw cause;
    }
  }
  const { rows } = await client.query(
    "select table_name from information_schema.tables where table_schema = 'public' order by table_name"
  );
  process.stdout.write(`\nTables: ${rows.map((r: { table_name: string }) => r.table_name).join(', ')}\n`);
  await client.end();
}

main().catch((cause) => { console.error(cause); process.exit(1); });
