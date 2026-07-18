const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
const postgres = require("postgres");

async function main() {
  const databaseUrl = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL is not available.");
  const sql = postgres(databaseUrl, { prepare:false, max:1 });
  try {
    await sql`create table if not exists careeros_migrations (filename text primary key, checksum text not null, applied_at timestamptz not null default now())`;
    const migrationDir = path.join(__dirname, "..", "db", "migrations");
    const files = (await fs.readdir(migrationDir)).filter((name) => /^\d+_.+\.sql$/.test(name)).sort();
    const recorded = new Map((await sql`select filename, checksum from careeros_migrations`).map((row) => [row.filename, row.checksum]));
    const applied = [];
    const skipped = [];
    for (const filename of files) {
      const source = await fs.readFile(path.join(migrationDir, filename), "utf8");
      const checksum = crypto.createHash("sha256").update(source).digest("hex");
      if (recorded.has(filename)) {
        if (recorded.get(filename) !== checksum) throw new Error(`Applied migration changed: ${filename}`);
        skipped.push(filename);
        continue;
      }
      await sql.begin(async (tx) => {
        await tx.unsafe(source);
        await tx`insert into careeros_migrations (filename, checksum) values (${filename}, ${checksum})`;
      });
      applied.push(filename);
    }
    const tables = await sql`select table_name from information_schema.tables where table_schema='public' order by table_name`;
    console.log(JSON.stringify({ command:"npm run db:migrate", applied, skipped, tables:tables.map((row) => row.table_name) }));
  } finally {
    await sql.end({ timeout:1 });
  }
}

main().catch((error) => { console.error(error.message); process.exitCode = 1; });
