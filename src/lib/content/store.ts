import { ensureSchema, getPool, isDbConfigured } from "@/lib/database";
import type { ContentKey } from "./schema";

export { isDbConfigured };

export interface DbPost {
  slug: string;
  title: string;
  date: string;
  category: string;
  tags: string[];
  excerpt: string;
  body: string;
  published: boolean;
  placeholder: boolean;
  updatedAt: string;
}

let ready: Promise<void> | null = null;
function ensureContentSchema(): Promise<void> {
  if (!ready) {
    ready = getPool()
      .query(
        `CREATE TABLE IF NOT EXISTS site_content (
           key TEXT PRIMARY KEY,
           value JSONB NOT NULL,
           updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
         );
         CREATE TABLE IF NOT EXISTS blog_posts (
           slug TEXT PRIMARY KEY,
           title TEXT NOT NULL,
           date TEXT NOT NULL,
           category TEXT NOT NULL,
           tags JSONB NOT NULL DEFAULT '[]',
           excerpt TEXT NOT NULL,
           body TEXT NOT NULL DEFAULT '',
           published BOOLEAN NOT NULL DEFAULT TRUE,
           placeholder BOOLEAN NOT NULL DEFAULT FALSE,
           updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
         );`,
      )
      .then(() => undefined)
      .catch((e) => {
        ready = null;
        throw e;
      });
  }
  return ready;
}

export async function readOverrides(): Promise<{ content: Partial<Record<ContentKey, unknown>>; posts: DbPost[] }> {
  await ensureContentSchema();
  const pool = getPool();
  const [c, p] = await Promise.all([
    pool.query("SELECT key, value FROM site_content"),
    pool.query("SELECT slug, title, date, category, tags, excerpt, body, published, placeholder, updated_at FROM blog_posts"),
  ]);
  const content: Partial<Record<ContentKey, unknown>> = {};
  for (const r of c.rows) content[r.key as ContentKey] = r.value;
  return { content, posts: p.rows.map(rowToPost) };
}

const rowToPost = (r: Record<string, unknown>): DbPost => ({
  slug: r.slug as string,
  title: r.title as string,
  date: r.date as string,
  category: r.category as string,
  tags: Array.isArray(r.tags) ? (r.tags as string[]) : [],
  excerpt: r.excerpt as string,
  body: r.body as string,
  published: r.published as boolean,
  placeholder: r.placeholder as boolean,
  updatedAt: new Date(r.updated_at as string).toISOString(),
});

export async function saveContent(key: ContentKey, value: unknown) {
  await ensureContentSchema();
  await getPool().query(
    `INSERT INTO site_content (key, value, updated_at) VALUES ($1, $2::jsonb, NOW())
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
    [key, JSON.stringify(value)],
  );
}

export async function resetContent(key: ContentKey) {
  await ensureContentSchema();
  await getPool().query("DELETE FROM site_content WHERE key = $1", [key]);
}

export async function upsertPost(p: Omit<DbPost, "updatedAt">) {
  await ensureContentSchema();
  await getPool().query(
    `INSERT INTO blog_posts (slug, title, date, category, tags, excerpt, body, published, placeholder, updated_at)
     VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8,$9,NOW())
     ON CONFLICT (slug) DO UPDATE SET title=EXCLUDED.title, date=EXCLUDED.date, category=EXCLUDED.category,
       tags=EXCLUDED.tags, excerpt=EXCLUDED.excerpt, body=EXCLUDED.body, published=EXCLUDED.published,
       placeholder=EXCLUDED.placeholder, updated_at=NOW()`,
    [p.slug, p.title, p.date, p.category, JSON.stringify(p.tags), p.excerpt, p.body, p.published, p.placeholder],
  );
}

export async function deletePost(slug: string) {
  await ensureContentSchema();
  await getPool().query("DELETE FROM blog_posts WHERE slug = $1", [slug]);
}

export interface AdminGuestEntry {
  id: number;
  name: string;
  message: string;
  website: string | null;
  approved: boolean;
  createdAt: string;
}

export async function listAllGuestbook(): Promise<AdminGuestEntry[]> {
  await ensureSchema();
  const { rows } = await getPool().query(
    "SELECT id, name, message, website, approved, created_at FROM guestbook_entries ORDER BY approved ASC, created_at DESC LIMIT 300",
  );
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    message: r.message,
    website: r.website,
    approved: r.approved,
    createdAt: new Date(r.created_at).toISOString(),
  }));
}

export async function setGuestApproved(id: number, approved: boolean) {
  await ensureSchema();
  await getPool().query("UPDATE guestbook_entries SET approved = $2 WHERE id = $1", [id, approved]);
}

export async function deleteGuestEntry(id: number) {
  await ensureSchema();
  await getPool().query("DELETE FROM guestbook_entries WHERE id = $1", [id]);
}
