export type ProjectStatus = "Completed" | "In progress" | "Experimental" | "Archived";

export interface Project {
  slug: string;
  name: string;
  status: ProjectStatus;
  featured: boolean;
  summary: string;
  overview: string;
  features: string[];
  stack: string[];
  /** Data flow steps. Only what the resume supports. */
  dataFlow: string[];
  repoUrl: string | null;
  liveUrl: string | null;
  screenshots: { src: string; alt: string }[];
  /** Case-study sections Jayesh still needs to write. Shown as clear placeholders. */
  pending: string[];
}

export interface TimelineItem {
  id: string;
  category: "Education" | "Leadership" | "Club" | "Open source" | "Competitive programming";
  title: string;
  org: string;
  /** Human readable, taken from the resume. */
  when: string;
  note: string;
}

export interface SkillGroup {
  name: string;
  items: string[];
}

export interface SocialLink {
  id: "github" | "linkedin" | "instagram" | "discord" | "leetcode" | "codeforces" | "codechef" | "email";
  label: string;
  /** Null until Jayesh supplies it. Never invent handles. */
  url: string | null;
  display: string | null;
}

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  category: string;
  tags: string[];
  excerpt: string;
  placeholder: boolean;
  body: string[];
}

export interface KnowledgeChunk {
  id: string;
  title: string;
  section: string;
  /** Page on the site that backs this chunk. */
  href: string;
  text: string;
  visibility: "public";
}

export interface Profile {
  name: string;
  handle: string;
  role: string;
  location: string;
  email: string;
  siteUrl: string;
  intro: string;
  summary: string;
  availability: { open: boolean; text: string };
  leetcodeSolved: number;
  education: { institution: string; degree: string; years: string; cgpa: string; hsc: string; ssc: string };
  interests: string[];
  resumePath: string;
}

export interface Now {
  updatedAt: string;
  building: string[];
  learning: string[];
  exploring: string[];
  milestones: string[];
  ongoing: string[];
}

/** Everything the public site renders. Defaults live in src/data, edits made in /admin live in the database. */
export interface SiteContent {
  profile: Profile;
  socialLinks: SocialLink[];
  projects: Project[];
  skills: SkillGroup[];
  timeline: TimelineItem[];
  now: Now;
  posts: BlogPost[];
}
