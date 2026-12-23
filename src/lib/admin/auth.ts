import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE, SESSION_MAX_AGE_S, createToken, sameOrigin, sessionSecret, verifyToken } from "./session";

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  return verifyToken(jar.get(SESSION_COOKIE)?.value, sessionSecret());
}

/** Use at the top of every admin API handler. Returns a response to send back, or null when allowed. */
export async function guardAdmin(req: Request, opts: { write?: boolean } = {}): Promise<NextResponse | null> {
  if (!(await isAdmin())) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  if (opts.write && !sameOrigin(req.headers)) return NextResponse.json({ error: "Bad request origin." }, { status: 403 });
  return null;
}

export async function startSession() {
  const secret = sessionSecret();
  if (!secret) throw new Error("ADMIN_PASSWORD is not configured");
  const jar = await cookies();
  jar.set(SESSION_COOKIE, createToken(secret), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_S,
  });
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}
