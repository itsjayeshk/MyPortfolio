import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin/auth";
import { revalidatePath } from "next/cache";
import { isDbConfigured } from "@/lib/database";
import { deleteGuestEntry, listAllGuestbook, setGuestApproved } from "@/lib/content/store";

export const dynamic = "force-dynamic";

const fail = (e: unknown) => {
  console.error("[admin/guestbook]", e instanceof Error ? e.message : e);
  return NextResponse.json({ error: "Database error. Check DATABASE_URL and the Render logs." }, { status: 500 });
};

export async function GET(req: Request) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  if (!isDbConfigured()) return NextResponse.json({ dbConfigured: false, entries: [] });
  try {
    return NextResponse.json({ dbConfigured: true, entries: await listAllGuestbook() });
  } catch (e) {
    return fail(e);
  }
}

export async function PATCH(req: Request) {
  const denied = await guardAdmin(req, { write: true });
  if (denied) return denied;
  let b: { id?: unknown; approved?: unknown };
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!Number.isInteger(b.id) || typeof b.approved !== "boolean") return NextResponse.json({ error: "Bad request." }, { status: 400 });
  try {
    await setGuestApproved(b.id as number, b.approved);
  } catch (e) {
    return fail(e);
  }
  revalidatePath("/guestbook");
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const denied = await guardAdmin(req, { write: true });
  if (denied) return denied;
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!Number.isInteger(id)) return NextResponse.json({ error: "Bad request." }, { status: 400 });
  try {
    await deleteGuestEntry(id);
  } catch (e) {
    return fail(e);
  }
  revalidatePath("/guestbook");
  return NextResponse.json({ ok: true });
}
