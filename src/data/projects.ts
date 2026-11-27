import type { Project } from "@/types";

/**
 * Only projects documented in the resume are listed. Add repo and live URLs when you have them.
 * `pending` lists case-study sections that still need your own writing.
 */
export const projects: Project[] = [
  {
    slug: "contestx",
    name: "ContestX",
    status: "Completed",
    featured: true,
    summary:
      "A unified contest calendar that aggregates upcoming programming contests from LeetCode, Codeforces and CodeChef.",
    overview:
      "ContestX collects upcoming programming contests from LeetCode, Codeforces and CodeChef into one calendar and reminds users before they start. Built and deployed independently.",
    features: [
      "Aggregates upcoming contests from LeetCode, Codeforces and CodeChef.",
      "Background workers run recurring provider synchronization.",
      "PostgreSQL and Prisma workflows for bookmarks, preferences and scheduled reminders.",
      "In-app and browser push notifications.",
      "Calendar feeds.",
      "Contest rescheduling support.",
      "Retry-aware reminder processing.",
    ],
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Tailwind CSS"],
    dataFlow: [
      "Background workers sync contest data from each provider on a recurring schedule.",
      "Contests are stored in PostgreSQL through Prisma.",
      "Users set bookmarks and preferences, which also live in PostgreSQL.",
      "Scheduled reminders are processed with retries and delivered as in-app or browser push notifications.",
    ],
    repoUrl: "https://github.com/itsjayeshk/ContestX",
    liveUrl: "https://contestx-web.onrender.com/",
    screenshots: [
  { src: "/images/contestx1.png", alt: "ContestX landing page" },
  { src: "/images/contestx2.png", alt: "ContestX contest dashboard" },
  { src: "/images/contestx3.png", alt: "ContestX upcoming contests" },
  { src: "/images/contestx4.png", alt: "ContestX contest calendar" },
  { src: "/images/contestx5.png", alt: "ContestX contest details" },
  { src: "/images/contestx6.png", alt: "ContestX analytics dashboard" },
  { src: "/images/contestx7.png", alt: "ContestX user preferences and settings" },
],
    pending: ["Problem statement", "Motivation", "Architecture diagram", "Challenges and solutions", "Lessons learned"],
  },
  {
    slug: "smart-pantry",
    name: "Smart Pantry",
    status: "Completed",
    featured: true,
    summary:
      "An AI-assisted pantry-management application for inventory tracking, expiry monitoring, recipe recommendations and food-waste analytics.",
    overview:
      "Smart Pantry helps users track what they have, watch expiry dates, get recipe recommendations and see food-waste analytics. Built and deployed independently.",
    features: [
      "Inventory tracking and expiry monitoring.",
      "Recipe recommendations and AI-assisted recipe generation.",
      "Grocery lists and meal planning.",
      "Food-waste analytics.",
      "JWT-based authentication and modular REST APIs.",
      "Scheduled expiry checks.",
    ],
    stack: ["Python", "Flask", "MongoDB", "PyMongo", "OpenAI API"],
    dataFlow: [
      "Users authenticate with JWT and call modular REST APIs built with Flask.",
      "Pantry items and expiry dates are stored in MongoDB through PyMongo.",
      "Scheduled expiry checks run against stored items.",
      "AI-assisted recipe generation uses the OpenAI API.",
    ],
    repoUrl: "https://github.com/itsjayeshk/smart-pantry",
    liveUrl: "https://smart-pantry-hcrj.onrender.com/",
    screenshots: [
  { src: "/images/smartpantry1.png", alt: "Smart Pantry home dashboard" },
  { src: "/images/smartpantry2.png", alt: "Smart Pantry inventory management" },
  { src: "/images/smartpantry3.png", alt: "Smart Pantry food and recipe management" },
  { src: "/images/smartpantry4.png", alt: "Smart Pantry food-waste analytics" },
],
    pending: ["Problem statement", "Motivation", "Architecture diagram", "Challenges and solutions", "Lessons learned"],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
