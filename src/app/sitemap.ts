import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { profile, projects, posts } = await getContent();
  const base = profile.siteUrl.replace(/\/$/, "");
  const pages = ["", "/about", "/projects", "/experience", "/activity", "/now", "/blog", "/ask", "/contact", "/resume", "/guestbook"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.7 })),
    ...projects.map((p) => ({ url: `${base}/projects/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...posts.filter((p) => !p.placeholder).map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.date, priority: 0.6 })),
  ];
}
