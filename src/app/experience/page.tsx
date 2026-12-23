import type { Metadata } from "next";
import PageHead from "@/components/ui/PageHead";
import Timeline from "@/components/ui/Timeline";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Experience",
  description: "Education, leadership, club activities and open-source participation of Jayesh Khandelwal.",
  alternates: { canonical: "/experience" },
};

export default async function ExperiencePage() {
  const { timeline } = await getContent();
  return (
    <div className="wrap">
      <PageHead label="Experience" title="EXPERIENCE" lead="Education, leadership, clubs and open source. Only verified entries from the resume are listed." />
      <Timeline items={timeline} />
      <div className="notice" style={{ margin: "32px 0 72px" }}>
        No professional employment or certifications are listed because none were supplied. 
      </div>
    </div>
  );
}
