import type { Metadata } from "next";
import { timeline } from "@/data/experience";
import PageHead from "@/components/ui/PageHead";
import Timeline from "@/components/ui/Timeline";

export const metadata: Metadata = {
  title: "Experience",
  description: "Education, leadership, club activities and open-source participation of Jayesh Khandelwal.",
  alternates: { canonical: "/experience" },
};

export default function ExperiencePage() {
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
