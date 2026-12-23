import { unstable_cache } from "next/cache";
import type { BlogPost, SiteContent } from "@/types";
import { profile as defaultProfile } from "@/data/profile";
import { socialLinks as defaultSocial } from "@/data/social-links";
import { projects as defaultProjects } from "@/data/projects";
import { skills as defaultSkills } from "@/data/skills";
import { timeline as defaultTimeline } from "@/data/experience";
import { now as defaultNow } from "@/data/now";
import { posts as defaultPosts } from "@/data/blog";
import { CONTENT_SCHEMAS, type ContentKey } from "./schema";
import { parseBody } from "./body";
import { isDbConfigured, readOverrides, type DbPost } from "./store";

export const CONTENT_TAG = "site-content";

export function getDefaults(): SiteContent {
  return {
    profile: { ...defaultProfile, interests: [...defaultProfile.interests], availability: { ...defaultProfile.availability }, education: { ...defaultProfile.education } },
    socialLinks: defaultSocial.map((l) => ({ ...l })),
    projects: defaultProjects,
    skills: defaultSkills,
    timeline: defaultTimeline,
    now: defaultNow,
    posts: defaultPosts,
  };
}

/** Pure merge so it can be tested without a database. Invalid overrides are ignored, never trusted. */
export function mergeContent(
  defaults: SiteContent,
  overrides: Partial<Record<ContentKey, unknown>>,
  dbPosts: DbPost[],
): SiteContent {
  const out: SiteContent = { ...defaults };
  const pick = <K extends ContentKey>(key: K): unknown => {
    if (overrides[key] === undefined) return undefined;
    const r = CONTENT_SCHEMAS[key].safeParse(overrides[key]);
    return r.success ? r.data : undefined;
  };
  const p = pick("profile");
  if (p) out.profile = { ...defaults.profile, ...(p as object) } as SiteContent["profile"];
  const s = pick("socialLinks");
  if (s) out.socialLinks = s as SiteContent["socialLinks"];
  const pr = pick("projects");
  if (pr) out.projects = pr as SiteContent["projects"];
  const sk = pick("skills");
  if (sk) out.skills = sk as SiteContent["skills"];
  const t = pick("timeline");
  if (t) out.timeline = t as SiteContent["timeline"];
  const n = pick("now");
  if (n) out.now = n as SiteContent["now"];

  // The email row always follows the profile email so the two can never disagree.
  out.socialLinks = out.socialLinks.map((l) =>
    l.id === "email" ? { ...l, url: `mailto:${out.profile.email}`, display: out.profile.email } : l,
  );

  const bySlug = new Map<string, BlogPost>(defaults.posts.map((x) => [x.slug, x]));
  for (const d of dbPosts) {
    if (!d.published) bySlug.delete(d.slug);
    else bySlug.set(d.slug, { slug: d.slug, title: d.title, date: d.date, category: d.category, tags: d.tags, excerpt: d.excerpt, placeholder: d.placeholder, body: parseBody(d.body) });
  }
  out.posts = [...bySlug.values()].sort((a, b) => (a.date < b.date ? 1 : -1));
  return out;
}

const cachedOverrides = unstable_cache(readOverrides, ["site-overrides"], { tags: [CONTENT_TAG], revalidate: 300 });

/** Defaults from src/data, overlaid with whatever was saved in /admin. Falls back to defaults if the database is unreachable. */
export async function getContent(): Promise<SiteContent> {
  const defaults = getDefaults();
  if (!isDbConfigured()) return defaults;
  try {
    const { content, posts } = await cachedOverrides();
    return mergeContent(defaults, content, posts);
  } catch (e) {
    console.error("[content] database unavailable, using built-in content:", e instanceof Error ? e.message : e);
    return defaults;
  }
}

export const readingTime = (post: BlogPost) => Math.max(1, Math.round(post.body.join(" ").split(/\s+/).filter(Boolean).length / 200));

export const relatedPosts = (posts: BlogPost[], post: BlogPost) =>
  posts
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({ p, score: p.tags.filter((t) => post.tags.includes(t)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);
