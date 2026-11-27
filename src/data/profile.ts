/**
 * Single source of truth for public profile information.
 * Everything here comes from Jayesh's resume. Phone number is intentionally NOT included
 * so it can never reach the site or KERNEL.
 */
export const profile = {
  name: "Jayesh Khandelwal",
  handle: "itsjayeshk",
  role: "Software engineering | Backend | AI / GenAI",
  location: "Pune, Maharashtra",
  email: "jayeshkwal2209@gmail.com",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://jayeshk.dev",
  intro:
    "Computer science undergraduate at VIT Pune. I build and deploy full-stack products, with a focus on backend systems and AI applications.",
  summary:
    "Computer Science undergraduate at VIT Pune with hands-on experience independently building and deploying full-stack products. Built ContestX, a programming-contest aggregation and reminder platform, and Smart Pantry, an AI-assisted pantry and recipe application. Strong foundation in C++, Python, TypeScript, backend APIs and databases.",
  /** Edit these two lines to change the availability badge across the site. */
  availability: { open: true, text: "Open to internship opportunities" },
  leetcodeSolved: 490,
  education: {
    institution: "Vishwakarma Institute of Technology (VIT), Pune",
    degree: "B.Tech, Computer Science and Engineering",
    years: "2025 to 2029",
    cgpa: "8.6 / 10",
    hsc: "82%",
    ssc: "95%",
  },
  interests: ["Backend systems", "AI / GenAI applications", "Extended reality and Unity", "Competitive programming"],
  resumePath: "/resume/Jayesh_Khandelwal_Resume.pdf",
  /** Put your photo in public/images/ and set this, e.g. "/images/jayesh.jpg". Leave null to hide it. */
  // photo: "/images/jayesh.png" as string | null,            WILL ADD IT LATER
} as const;

export const socialLinks = [
  {
    label: "GitHub",
    href: `https://github.com/${profile.handle}`,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/jayesh-khandelwal-vit/",
  },
  {
    label: "LeetCode",
    href: "https://leetcode.com/u/itsjayeshk/",
  },
];


export const skillGroups = [
  {
    name: "Programming Languages",
    items: ["C++", "Python", "JavaScript", "TypeScript", "SQL"],
  },
  {
    name: "Backend & Databases",
    items: ["Node.js", "Next.js", "REST APIs", "PostgreSQL", "MongoDB"],
  },
  {
    name: "AI / GenAI",
    items: ["Generative AI", "RAG", "LangChain", "Gemini API", "Qdrant"],
  },
  {
    name: "Tools & Technologies",
    items: ["Git", "GitHub", "VS Code", "Docker", "Unity"],
  },
  {
    name: "Computer Science",
    items: ["Data Structures & Algorithms", "OOP", "DBMS", "System Design"],
  },
];
