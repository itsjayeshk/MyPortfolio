import { Pool } from "pg";

export interface GuestEntry {
  id: number;
  name: string;
  message: string;
  website: string | null;
  createdAt: string;
}

let pool: Pool | null = null;
let schemaReady: Promise<void> | null = null;

export const isDbConfigured = () => Boolean(process.env.DATABASE_URL);

export function getPool(): Pool {
  if (!pool) {
    const url = process.env.DATABASE_URL!;
    const local = /localhost|127\.0\.0\.1/.test(url);
    pool = new Pool({
      connectionString: url,
      max: 5,
      connectionTimeoutMillis: 5000,
      ssl: local ? undefined : { rejectUnauthorized: false },
    });
  }
  return pool;
}

/** Mirrors migrations/001_guestbook.sql so a fresh database works without a manual step. */
export function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = getPool()
      .query(
        `CREATE TABLE IF NOT EXISTS guestbook_entries (
          id SERIAL PRIMARY KEY,
          name VARCHAR(60) NOT NULL,
          message VARCHAR(500) NOT NULL,
          website VARCHAR(200),
          approved BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS guestbook_approved_idx ON guestbook_entries (approved, created_at DESC);`,
      )
      .then(() => undefined)
      .catch((e) => {
        schemaReady = null;
        throw e;
      });
  }
  return schemaReady;
}

export async function listApprovedEntries(): Promise<GuestEntry[]> {
  await ensureSchema();
  const { rows } = await getPool().query(
    "SELECT id, name, message, website, created_at FROM guestbook_entries WHERE approved = TRUE ORDER BY created_at DESC LIMIT 100",
  );
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    message: r.message,
    website: r.website,
    createdAt: new Date(r.created_at).toISOString(),
  }));
}

/** New entries are stored unapproved. They are never shown until you approve them (see README). */
export async function createPendingEntry(input: { name: string; message: string; website: string | null }) {
  await ensureSchema();
  await getPool().query(
    "INSERT INTO guestbook_entries (name, message, website, approved) VALUES ($1, $2, $3, FALSE)",
    [input.name, input.message, input.website],
  );
}
