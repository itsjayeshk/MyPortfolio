import { NextResponse } from "next/server";
import { endSession } from "@/lib/admin/auth";
import { sameOrigin } from "@/lib/admin/session";

export async function POST(req: Request) {
  if (!sameOrigin(req.headers)) return NextResponse.json({ error: "Bad request." }, { status: 403 });
  await endSession();
  return NextResponse.json({ ok: true });
}
