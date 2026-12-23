import type { Metadata } from "next";
import PageHead from "@/components/ui/PageHead";
import ProjectCard from "@/components/ui/ProjectCard";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Projects",
  description: "Projects built by Jayesh Khandelwal: ContestX and Smart Pantry, with stack, features and data flow.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage() {
  const { projects } = await getContent();
  return (
    <div className="wrap">
      <PageHead label="Projects" title="PROJECTS" lead="Documented projects with their real status. More case studies will be added as they are written." />
      {projects.map((p) => (
        <ProjectCard key={p.slug} project={p} detailed />
      ))}
      <div className="notice" style={{ marginBottom: 72 }}>
        Other projects (distributed systems, RAG apps, Unity games) will appear here once their documentation is added.
      </div>
    </div>
  );
}
