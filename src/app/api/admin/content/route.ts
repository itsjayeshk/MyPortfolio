import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin/auth";
import { revalidateSite } from "@/lib/admin/revalidate";
import { getContent, getDefaults } from "@/lib/content";
import { CONTENT_KEYS, CONTENT_SCHEMAS, isContentKey } from "@/lib/content/schema";
import { isDbConfigured, readOverrides, resetContent, saveContent } from "@/lib/content/store";

export const dynamic = "force-dynamic";

const dbError = (e: unknown) => {
  console.error("[admin/content]", e instanceof Error ? e.message : e);
  return NextResponse.json({ error: "Database error. Check DATABASE_URL (use the External URL locally) and the Render logs." }, { status: 500 });
};

export async function GET(req: Request) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  const defaults = getDefaults();
  const content = await getContent();
  let overridden: string[] = [];
  if (isDbConfigured()) {
    try {
      overridden = Object.keys((await readOverrides()).content);
    } catch {
      /* the editor still loads; saving will report the database problem */
    }
  }
  const pick = (c: typeof content) => Object.fromEntries(CONTENT_KEYS.map((k) => [k, c[k as keyof typeof c]]));
  return NextResponse.json({ dbConfigured: isDbConfigured(), overridden, current: pick(content), defaults: pick(defaults) });
}

export async function PUT(req: Request) {
  const denied = await guardAdmin(req, { write: true });
  if (denied) return denied;
  if (!isDbConfigured()) return NextResponse.json({ error: "DATABASE_URL is not set, so edits cannot be saved." }, { status: 503 });
  let body: { key?: unknown; value?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!isContentKey(body.key)) return NextResponse.json({ error: "Unknown section." }, { status: 400 });
  const parsed = CONTENT_SCHEMAS[body.key].safeParse(body.value);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json({ error: `${issue.path.join(" > ") || "Value"}: ${issue.message}` }, { status: 422 });
  }
  try {
    await saveContent(body.key, parsed.data);
  } catch (e) {
    return dbError(e);
  }
  revalidateSite();
  return NextResponse.json({ ok: true });
}

/** Resets one section back to the built-in content from src/data. */
export async function DELETE(req: Request) {
  const denied = await guardAdmin(req, { write: true });
  if (denied) return denied;
  const key = new URL(req.url).searchParams.get("key");
  if (!isContentKey(key)) return NextResponse.json({ error: "Unknown section." }, { status: 400 });
  try {
    await resetContent(key);
  } catch (e) {
    return dbError(e);
  }
  revalidateSite();
  return NextResponse.json({ ok: true });
}
