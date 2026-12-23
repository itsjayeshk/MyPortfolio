import { z } from "zod";

/** Links end up in href attributes, so only http(s), mailto and site-relative paths are allowed. Never javascript:. */
export const safeUrl = z
  .string()
  .trim()
  .max(500)
  .refine((u) => /^(https?:\/\/|mailto:|\/(?!\/))/i.test(u), "Use a full https:// link, mailto: or a path starting with /");
const optUrl = z.union([safeUrl, z.literal(""), z.null()]).transform((v) => (v ? v : null));
const str = (max: number) => z.string().trim().max(max);
const req = (max: number) => z.string().trim().min(1, "Required").max(max);
const lines = (maxItems: number, maxLen: number) => z.array(req(maxLen)).max(maxItems);
const slug = z.string().trim().toLowerCase().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Lowercase letters, numbers and hyphens only").max(90);
const imagePath = z
  .string()
  .trim()
  .max(300)
  .refine((u) => /^(https?:\/\/|\/(?!\/))/i.test(u), "Use /images/name.png or a full https:// link");

export const profileSchema = z.object({
  name: req(80),
  handle: req(40),
  role: req(160),
  location: req(80),
  email: z.string().trim().email().max(120),
  intro: req(400),
  summary: req(1200),
  availability: z.object({ open: z.boolean(), text: req(120) }),
  leetcodeSolved: z.coerce.number().int().min(0).max(100000),
  education: z.object({
    institution: req(160),
    degree: req(160),
    years: req(40),
    cgpa: str(40),
    hsc: str(40),
    ssc: str(40),
  }),
  interests: lines(20, 80),
  resumePath: imagePath,
});

export const socialLinksSchema = z
  .array(
    z.object({
      id: z.enum(["github", "linkedin", "instagram", "discord", "leetcode", "codeforces", "codechef", "email"]),
      label: req(40),
      url: optUrl,
      display: z.union([str(160), z.null()]).transform((v) => v || null),
    }),
  )
  .max(12);

export const projectsSchema = z
  .array(
    z.object({
      slug,
      name: req(80),
      status: z.enum(["Completed", "In progress", "Experimental", "Archived"]),
      featured: z.boolean(),
      summary: req(400),
      overview: req(1500),
      features: lines(30, 300),
      stack: lines(30, 40),
      dataFlow: lines(30, 300),
      repoUrl: optUrl,
      liveUrl: optUrl,
      screenshots: z.array(z.object({ src: imagePath, alt: req(160) })).max(20),
      pending: lines(20, 80),
    }),
  )
  .max(60)
  .refine((a) => new Set(a.map((p) => p.slug)).size === a.length, "Two projects share the same slug");

export const skillsSchema = z.array(z.object({ name: req(60), items: lines(40, 60) })).max(20);

export const timelineSchema = z
  .array(
    z.object({
      id: slug,
      category: z.enum(["Education", "Leadership", "Club", "Open source", "Competitive programming"]),
      title: req(120),
      org: req(160),
      when: req(60),
      note: str(500),
    }),
  )
  .max(60)
  .refine((a) => new Set(a.map((p) => p.id)).size === a.length, "Two entries share the same id");

export const nowSchema = z.object({
  updatedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  building: lines(20, 400),
  learning: lines(20, 400),
  exploring: lines(20, 400),
  milestones: lines(20, 400),
  ongoing: lines(20, 400),
});

export const CONTENT_SCHEMAS = {
  profile: profileSchema,
  socialLinks: socialLinksSchema,
  projects: projectsSchema,
  skills: skillsSchema,
  timeline: timelineSchema,
  now: nowSchema,
} as const;
export type ContentKey = keyof typeof CONTENT_SCHEMAS;
export const CONTENT_KEYS = Object.keys(CONTENT_SCHEMAS) as ContentKey[];
export const isContentKey = (k: unknown): k is ContentKey => typeof k === "string" && k in CONTENT_SCHEMAS;

export const postInputSchema = z.object({
  slug,
  title: req(160),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  category: req(60),
  tags: z.array(z.string().trim().toLowerCase().regex(/^[a-z0-9+#.-]{1,30}$/, "Tags: letters, numbers, - only")).max(12),
  excerpt: req(400),
  body: z.string().max(60000),
  published: z.boolean(),
  placeholder: z.boolean(),
});
export type PostInput = z.infer<typeof postInputSchema>;
