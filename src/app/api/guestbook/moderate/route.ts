import { z } from "zod";
import { getPool } from "@/lib/db";
export const runtime = "nodejs";
const actionSchema = z.object({ id: z.string().uuid(), approved: z.boolean() });
async function ensureTable() {
  await getPool().query(`CREATE TABLE IF NOT EXISTS guestbook_entries (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(70) NOT NULL, message VARCHAR(700) NOT NULL, website VARCHAR(200), approved BOOLEAN NOT NULL DEFAULT FALSE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
}
export async function GET(request: Request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!process.env.GUESTBOOK_ADMIN_TOKEN || token !== process.env.GUESTBOOK_ADMIN_TOKEN) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!process.env.DATABASE_URL) return Response.json({ error: "DATABASE_URL is not configured." }, { status: 503 });
  try {
    await ensureTable();
    const result = await getPool().query("SELECT id, name, message, website, created_at FROM guestbook_entries WHERE approved = FALSE ORDER BY created_at ASC LIMIT 100");
    return Response.json({ entries: result.rows }, { headers: { "Cache-Control": "no-store" } });
  } catch { return Response.json({ error: "Guestbook unavailable." }, { status: 503 }); }
}
export async function PATCH(request: Request) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!process.env.GUESTBOOK_ADMIN_TOKEN || token !== process.env.GUESTBOOK_ADMIN_TOKEN) return Response.json({ error: "Unauthorized" }, { status: 401 });
  let data: z.infer<typeof actionSchema>;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).byteLength > 1000) return Response.json({ error: "Invalid moderation request." }, { status: 413 });
    data = actionSchema.parse(JSON.parse(raw));
  } catch { return Response.json({ error: "Invalid moderation request." }, { status: 400 }); }
  if (!process.env.DATABASE_URL) return Response.json({ error: "DATABASE_URL is not configured." }, { status: 503 });
  try {
    await ensureTable();
    const result = await getPool().query("UPDATE guestbook_entries SET approved = $1 WHERE id = $2 RETURNING id", [data.approved, data.id]);
    return result.rowCount ? Response.json({ ok: true }) : Response.json({ error: "Entry not found." }, { status: 404 });
  } catch { return Response.json({ error: "Guestbook unavailable." }, { status: 503 }); }
}
