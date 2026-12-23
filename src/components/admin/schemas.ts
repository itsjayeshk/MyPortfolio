/** Describes each editable section so one generic form can edit all of them. */
export type Field =
  | { k: string; label: string; type: "text" | "textarea" | "number" | "date"; hint?: string; rows?: number; hidden?: boolean }
  | { k: string; label: string; type: "bool"; hint?: string }
  | { k: string; label: string; type: "lines"; hint?: string; rows?: number }
  | { k: string; label: string; type: "select"; options: string[] }
  | { k: string; label: string; type: "group"; fields: Field[] }
  | { k: string; label: string; type: "list"; fields: Field[]; blank: () => Record<string, unknown>; titleKey: string; noun: string };

export interface Section {
  key: "profile" | "socialLinks" | "projects" | "skills" | "timeline" | "now";
  tab: string;
  intro: string;
  /** "object" edits one record, "list" edits an array of records. */
  shape: "object" | "list";
  fields: Field[];
  blank?: () => Record<string, unknown>;
  titleKey?: string;
  noun?: string;
  /** Fixed lists cannot add, remove or reorder items. */
  fixed?: boolean;
}

export const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
const uid = () => `item-${Date.now().toString(36)}`;

export const SECTIONS: Section[] = [
  {
    key: "profile",
    tab: "Profile",
    intro: "Your name, intro, education and availability. Shown on Home, About, Resume, Contact, and used by KERNEL.",
    shape: "object",
    fields: [
      { k: "name", label: "Full name", type: "text" },
      { k: "handle", label: "GitHub handle", type: "text" },
      { k: "role", label: "Role line", type: "text", hint: "Shown in the spec sheet on the home page." },
      { k: "location", label: "Location", type: "text" },
      { k: "email", label: "Public email", type: "text", hint: "Also updates the Email link everywhere." },
      { k: "intro", label: "Short intro", type: "textarea", rows: 3 },
      { k: "summary", label: "Summary (About page)", type: "textarea", rows: 5 },
      {
        k: "availability",
        label: "Availability badge",
        type: "group",
        fields: [
          { k: "open", label: "Show the badge", type: "bool" },
          { k: "text", label: "Badge text", type: "text" },
        ],
      },
      { k: "leetcodeSolved", label: "LeetCode problems solved", type: "number", hint: "Shown as the fallback when live LeetCode data is unavailable." },
      {
        k: "education",
        label: "Education",
        type: "group",
        fields: [
          { k: "institution", label: "Institution", type: "text" },
          { k: "degree", label: "Degree", type: "text" },
          { k: "years", label: "Years", type: "text" },
          { k: "cgpa", label: "CGPA", type: "text" },
          { k: "hsc", label: "HSC", type: "text" },
          { k: "ssc", label: "SSC", type: "text" },
        ],
      },
      { k: "interests", label: "Interests", type: "lines", hint: "One per line." },
      { k: "resumePath", label: "Resume file path", type: "text", hint: "The PDF itself lives in public/resume/. Change this if you rename it." },
    ],
  },
  {
    key: "socialLinks",
    tab: "Links",
    intro: "Leave a URL empty to show the link as not set. Your email row follows the Profile email automatically.",
    shape: "list",
    fixed: true,
    titleKey: "label",
    fields: [
      { k: "label", label: "Label", type: "text" },
      { k: "url", label: "URL", type: "text", hint: "Full https:// link." },
      { k: "display", label: "Text shown on the site", type: "text", hint: "For example github.com/yourname" },
    ],
  },
  {
    key: "projects",
    tab: "Projects",
    intro: "Each project gets its own case-study page. Screenshots are paths like /images/name.png (put the file in public/images/).",
    shape: "list",
    titleKey: "name",
    noun: "project",
    blank: () => ({
      slug: "", name: "", status: "In progress", featured: false, summary: "", overview: "", features: [], stack: [], dataFlow: [],
      repoUrl: null, liveUrl: null, screenshots: [], pending: [],
    }),
    fields: [
      { k: "name", label: "Name", type: "text" },
      { k: "slug", label: "URL slug", type: "text", hint: "Lowercase, hyphens. Leave empty for a new project and it is made from the name." },
      { k: "status", label: "Status", type: "select", options: ["Completed", "In progress", "Experimental", "Archived"] },
      { k: "featured", label: "Feature on the home page", type: "bool" },
      { k: "summary", label: "One-line summary", type: "textarea", rows: 2 },
      { k: "overview", label: "Overview", type: "textarea", rows: 4 },
      { k: "features", label: "Features", type: "lines", hint: "One per line.", rows: 6 },
      { k: "stack", label: "Tech stack", type: "lines", hint: "One per line." },
      { k: "dataFlow", label: "How it works (steps)", type: "lines", hint: "One step per line.", rows: 5 },
      { k: "repoUrl", label: "Repository URL", type: "text" },
      { k: "liveUrl", label: "Live URL", type: "text" },
      {
        k: "screenshots",
        label: "Screenshots",
        type: "list",
        noun: "screenshot",
        titleKey: "alt",
        blank: () => ({ src: "/images/", alt: "" }),
        fields: [
          { k: "src", label: "Image path", type: "text", hint: "/images/contestx1.png" },
          { k: "alt", label: "Description", type: "text" },
        ],
      },
      { k: "pending", label: "Sections still to write", type: "lines", hint: "Shown as placeholders. Delete lines as you write them." },
    ],
  },
  {
    key: "skills",
    tab: "Skills",
    intro: "Groups of skills shown on About, Resume and in KERNEL.",
    shape: "list",
    titleKey: "name",
    noun: "skill group",
    blank: () => ({ name: "", items: [] }),
    fields: [
      { k: "name", label: "Group name", type: "text" },
      { k: "items", label: "Skills", type: "lines", hint: "One per line.", rows: 6 },
    ],
  },
  {
    key: "timeline",
    tab: "Experience",
    intro: "Newest first. Shown on the Experience page, Home and Resume.",
    shape: "list",
    titleKey: "title",
    noun: "entry",
    blank: () => ({ id: uid(), category: "Club", title: "", org: "", when: "", note: "" }),
    fields: [
      { k: "title", label: "Title", type: "text" },
      { k: "org", label: "Organisation", type: "text" },
      { k: "when", label: "When", type: "text", hint: "Written as you want it shown, e.g. Oct 2025 to present." },
      { k: "category", label: "Category", type: "select", options: ["Education", "Leadership", "Club", "Open source", "Competitive programming"] },
      { k: "note", label: "Description", type: "textarea", rows: 3 },
      { k: "id", label: "Id", type: "text", hidden: true },
    ],
  },
  {
    key: "now",
    tab: "Now",
    intro: "The /now page and parts of About. Update it whenever your focus changes.",
    shape: "object",
    fields: [
      { k: "updatedAt", label: "Last updated", type: "date" },
      { k: "ongoing", label: "Ongoing roles", type: "lines", hint: "One per line.", rows: 3 },
      { k: "building", label: "Currently building", type: "lines", hint: "One per line.", rows: 4 },
      { k: "learning", label: "Currently learning", type: "lines", hint: "One per line.", rows: 5 },
      { k: "exploring", label: "Exploring", type: "lines", hint: "One per line.", rows: 4 },
      { k: "milestones", label: "Recent milestones", type: "lines", hint: "One per line.", rows: 4 },
    ],
  },
];
