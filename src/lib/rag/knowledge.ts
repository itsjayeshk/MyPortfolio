import type { KnowledgeChunk, SiteContent } from "@/types";
import { profile as defaultProfile } from "@/data/profile";
import { projects as defaultProjects } from "@/data/projects";
import { skills as defaultSkills } from "@/data/skills";
import { timeline as defaultTimeline } from "@/data/experience";
import { socialLinks as defaultSocial } from "@/data/social-links";

export type KnowledgeSource = Pick<SiteContent, "profile" | "projects" | "skills" | "timeline" | "socialLinks"> & Partial<Pick<SiteContent, "posts">>;

/**
 * Builds the public knowledge base from the same typed data the website renders.
 * Only public, approved information goes in. The phone number never exists in data/, so it cannot leak.
 */
export function buildKnowledge(src?: KnowledgeSource): KnowledgeChunk[] {
  const profile = src?.profile ?? defaultProfile;
  const projects = src?.projects ?? defaultProjects;
  const skills = src?.skills ?? defaultSkills;
  const timeline = src?.timeline ?? defaultTimeline;
  const socialLinks = src?.socialLinks ?? defaultSocial;
  const chunks: KnowledgeChunk[] = [];
  const add = (c: Omit<KnowledgeChunk, "visibility">) => chunks.push({ ...c, visibility: "public" });

  add({
    id: "profile",
    title: "Who Jayesh is",
    section: "Profile",
    href: "/about",
    text: `${profile.name} is a ${profile.role} focused student based in ${profile.location}. ${profile.summary}`,
  });

  add({
    id: "education",
    title: "Education",
    section: "Education",
    href: "/experience",
    text: `${profile.name} studies at ${profile.education.institution}: ${profile.education.degree}, ${profile.education.years}. CGPA ${profile.education.cgpa}. HSC ${profile.education.hsc}. SSC ${profile.education.ssc}.`,
  });

  add({
    id: "problem-solving",
    title: "Competitive programming",
    section: "Problem solving",
    href: "/activity",
    text: `${profile.name} has solved ${profile.leetcodeSolved} LeetCode problems (figure from his resume). He also has Codeforces and CodeChef profiles. He is Competitive Programming Head at the AWS Student Builder Group and a DSA Volunteer at GedIT Coding Club, VIT Pune.`,
  });

  for (const p of projects) {
    add({
      id: `project-${p.slug}`,
      title: p.name,
      section: "Projects",
      href: `/projects/${p.slug}`,
      text: `${p.name} (${p.status}). ${p.overview} Features: ${p.features.join(" ")} Stack: ${p.stack.join(", ")}. Data flow: ${p.dataFlow.join(" ")}`,
    });
  }

  for (const g of skills) {
    add({
      id: `skills-${g.name.toLowerCase().replace(/\W+/g, "-")}`,
      title: `Skills: ${g.name}`,
      section: "Skills",
      href: "/about",
      text: `${g.name}: ${g.items.join(", ")}.`,
    });
  }

  for (const t of timeline) {
    add({
      id: `exp-${t.id}`,
      title: t.title,
      section: t.category,
      href: "/experience",
      text: `${t.title}, ${t.org} (${t.when}). ${t.note}`.trim(),
    });
  }

  const known = socialLinks.filter((l) => l.url && l.id !== "email");
  add({
    id: "contact",
    title: "Contact and links",
    section: "Contact",
    href: "/contact",
    text: `Email: ${profile.email}. Public links: ${known.map((l) => `${l.label} ${l.url}`).join("; ") || "none listed yet"}. Resume download: ${profile.siteUrl}${profile.resumePath}. Profiles not yet listed on the site: ${socialLinks.filter((l) => !l.url).map((l) => l.label).join(", ") || "none"}.`,
  });

  add({
    id: "availability",
    title: "Availability",
    section: "Availability",
    href: "/contact",
    text: profile.availability.open
      ? `Availability status set by Jayesh: ${profile.availability.text}.`
      : "Jayesh has not marked himself as available.",
  });

  for (const post of (src?.posts ?? []).filter((x) => !x.placeholder)) {
    add({
      id: `post-${post.slug}`,
      title: post.title,
      section: "Blog",
      href: `/blog/${post.slug}`,
      text: `Blog post "${post.title}" (${post.date}). ${post.excerpt} ${post.body.join(" ").slice(0, 1500)}`,
    });
  }

  return chunks;
}

export const knowledge = buildKnowledge();
