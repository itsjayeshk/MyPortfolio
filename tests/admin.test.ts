import { describe, expect, it } from "vitest";
import { createToken, passwordMatches, sameOrigin, verifyToken } from "@/lib/admin/session";
import { parseBody, parseInline } from "@/lib/content/body";
import { CONTENT_SCHEMAS, postInputSchema, safeUrl } from "@/lib/content/schema";
import { mergeContent, getDefaults } from "@/lib/content";

const h = (o: Record<string, string>) => ({ get: (k: string) => o[k.toLowerCase()] ?? null });

describe("admin session", () => {
  const secret = "s".repeat(32);
  it("accepts a fresh token and rejects tampered, expired or wrong-secret ones", () => {
    const t = createToken(secret, 1000, 60);
    expect(verifyToken(t, secret, 2000)).toBe(true);
    expect(verifyToken(t, secret, 1000 + 61_000)).toBe(false);
    expect(verifyToken(t, "x".repeat(32), 2000)).toBe(false);
    expect(verifyToken(t.replace(/.$/, "A"), secret, 2000)).toBe(false);
    expect(verifyToken(undefined, secret)).toBe(false);
    expect(verifyToken(t, null)).toBe(false);
  });
  it("compares passwords", () => {
    expect(passwordMatches("abc", "abc")).toBe(true);
    expect(passwordMatches("abd", "abc")).toBe(false);
    expect(passwordMatches("abc", null)).toBe(false);
  });
  it("csrf guard", () => {
    expect(sameOrigin(h({ "content-type": "application/json", host: "a.com", origin: "https://a.com" }))).toBe(true);
    expect(sameOrigin(h({ "content-type": "application/json", host: "a.com", origin: "https://evil.com" }))).toBe(false);
    expect(sameOrigin(h({ "content-type": "text/plain", host: "a.com" }))).toBe(false);
  });
});

describe("validation", () => {
  it("blocks javascript: urls", () => {
    expect(safeUrl.safeParse("javascript:alert(1)").success).toBe(false);
    expect(safeUrl.safeParse("https://x.dev").success).toBe(true);
    expect(safeUrl.safeParse("//evil.com").success).toBe(false);
  });
  it("accepts current defaults", () => {
    const d = getDefaults();
    for (const k of Object.keys(CONTENT_SCHEMAS) as (keyof typeof CONTENT_SCHEMAS)[]) {
      const r = CONTENT_SCHEMAS[k].safeParse(d[k]);
      expect(r.success, `${k}: ${r.success ? "" : JSON.stringify(r.error.issues[0])}`).toBe(true);
    }
  });
  it("rejects bad post slug", () => {
    const base = { title: "t", date: "2026-01-01", category: "c", tags: [], excerpt: "e", body: "", published: true, placeholder: false };
    expect(postInputSchema.safeParse({ ...base, slug: "Bad Slug" }).success).toBe(false);
    expect(postInputSchema.safeParse({ ...base, slug: "good-slug" }).success).toBe(true);
  });
});

describe("blog body", () => {
  it("keeps fenced code together and splits paragraphs", () => {
    expect(parseBody("a\n\n```\nx\n\ny\n```\n\nb")).toEqual(["a", "```\nx\n\ny\n```", "b"]);
  });
  it("only allows safe link targets", () => {
    expect(parseInline("[x](javascript:alert(1))").some((n) => n.t === "link")).toBe(false);
    expect(parseInline("[x](https://a.com) `c` **b**").map((n) => n.t)).toEqual(["link", "text", "code", "text", "strong"]);
  });
});

describe("merge", () => {
  it("ignores invalid overrides and applies valid ones", () => {
    const d = getDefaults();
    const m = mergeContent(d, { skills: "garbage", now: { ...d.now, building: ["X"] } }, []);
    expect(m.skills).toEqual(d.skills);
    expect(m.now.building).toEqual(["X"]);
  });
  it("db posts override, add and hide built-ins", () => {
    const d = getDefaults();
    const first = d.posts[0].slug;
    const m = mergeContent(d, {}, [
      { slug: first, title: "T", date: "2026-12-01", category: "c", tags: [], excerpt: "e", body: "", published: false, placeholder: false, updatedAt: "" },
      { slug: "new", title: "N", date: "2027-01-01", category: "c", tags: [], excerpt: "e", body: "p1\n\np2", published: true, placeholder: false, updatedAt: "" },
    ]);
    expect(m.posts.find((p) => p.slug === first)).toBeUndefined();
    expect(m.posts[0].slug).toBe("new");
    expect(m.posts[0].body).toEqual(["p1", "p2"]);
  });
});
