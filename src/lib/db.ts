import { Pool } from "pg";

type GlobalWithPool = typeof globalThis & { __jayeshPool?: Pool };
export function getPool() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured");
  const global = globalThis as GlobalWithPool;
  if (!global.__jayeshPool) {
    global.__jayeshPool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : undefined, max: 5 });
  }
  return global.__jayeshPool;
}
