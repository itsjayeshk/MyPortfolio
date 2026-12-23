import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin/auth";
import { revalidateSite } from "@/lib/admin/revalidate";
import { getDefaults } from "@/lib/content";
import { bodyToText } from "@/lib/content/body";
import { postInputSchema } from "@/lib/content/schema";
import { deletePost, isDbConfigured, readOverrides, upsertPost } from "@/lib/content/store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  const builtIn = getDefaults().posts.map((p) => ({ ...p, body: bodyToText(p.body), published: true }));
  let saved: Awaited<ReturnType<typeof readOverrides>>["posts"] = [];
  if (isDbConfigured()) {
    try {
      saved = (await readOverrides()).posts;
    } catch (e) {
      console.error("[admin/posts]", e instanceof Error ? e.message : e);
      return NextResponse.json({ error: "Database error while loading posts." }, { status: 500 });
    }
  }
  return NextResponse.json({ dbConfigured: isDbConfigured(), builtIn, saved });
}

export async function PUT(req: Request) {
  const denied = await guardAdmin(req, { write: true });
  if (denied) return denied;
  if (!isDbConfigured()) return NextResponse.json({ error: "DATABASE_URL is not set, so posts cannot be saved." }, { status: 503 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = postInputSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json({ error: `${issue.path.join(" > ") || "Post"}: ${issue.message}` }, { status: 422 });
  }
  try {
    await upsertPost(parsed.data);
  } catch (e) {
    console.error("[admin/posts]", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "Database error while saving the post." }, { status: 500 });
  }
  revalidateSite();
  return NextResponse.json({ ok: true });
}

/** Removes the saved copy. For a built-in post this brings the original back; to hide it, save it as unpublished instead. */
export async function DELETE(req: Request) {
  const denied = await guardAdmin(req, { write: true });
  if (denied) return denied;
  const slug = new URL(req.url).searchParams.get("slug") ?? "";
  if (!/^[a-z0-9-]{1,90}$/.test(slug)) return NextResponse.json({ error: "Bad slug." }, { status: 400 });
  try {
    await deletePost(slug);
  } catch (e) {
    console.error("[admin/posts]", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "Database error while deleting." }, { status: 500 });
  }
  revalidateSite();
  return NextResponse.json({ ok: true });
}
