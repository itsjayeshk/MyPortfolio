
import { profile, skillGroups } from "@/data/profile";
import { projects } from "@/data/projects";
import { timeline } from "@/data/experience";

type KnowledgeChunk = { text: string; source?: string };

export const publicKnowledge = [
  `Name: ${profile.name}. ${profile.summary} Location: ${profile.location}. Public contact email: ${profile.email}. GitHub: https://github.com/${profile.handle}.`,

  `Education: ${profile.education.institution}; ${profile.education.degree}; ${profile.education.years}; CGPA ${profile.education.cgpa}; HSC ${profile.education.hsc}; SSC ${profile.education.ssc}.`,

  `LeetCode: ${profile.leetcodeSolved} problems solved, as recorded in the supplied resume. Difficulty breakdown, contest rating and ranking are not confirmed.`,

  `Skills: ${skillGroups.map((group) => `${group.name}: ${group.items.join(", ")}`).join(". ")}.`,

  ...projects.map(
    (project) =>
      `${project.name} (${project.status}). ${project.overview} Stack: ${project.stack.join(", ")}. Features: ${project.features.join("; ")}. Data flow: ${project.dataFlow.join("; ")}.`
  ),

  ...timeline.map(
    (item) =>
      `${item.title} at ${item.org}, ${item.when}. ${item.note}`
  ),
];

export function buildKnowledgeContext(retrieved: KnowledgeChunk[]) {
  if (retrieved.length) {
    return retrieved
      .map(
        (chunk, index) =>
          `[SOURCE ${index + 1}] (source: ${chunk.source || "approved public knowledge"}) ${chunk.text}`
      )
      .join("\n\n");
  }

  return publicKnowledge
    .map(
      (chunk, index) =>
        `[SOURCE ${index + 1}] (source: approved portfolio data) ${chunk}`
    )
    .join("\n\n");
}
