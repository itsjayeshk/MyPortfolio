import type { Metadata } from "next";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { timeline } from "@/data/experience";
import { skills } from "@/data/skills";
import PageHead from "@/components/ui/PageHead";
import TrackedLink from "@/components/ui/TrackedLink";

export const metadata: Metadata = {
  title: "Resume",
  description: "Resume of Jayesh Khandelwal. View online or download the PDF.",
  alternates: { canonical: "/resume" },
};

export default function ResumePage() {
  return (
    <div className="wrap">
      <PageHead label="Resume" title="RESUME" lead="The PDF below is the resume as supplied, unedited." />
      <div className="cta no-print" style={{ marginTop: 0, marginBottom: 32 }}>
        <TrackedLink className="btn solid" href={profile.resumePath} download event="resume_download" props={{ from: "resume_page" }}>
          Download PDF
        </TrackedLink>
        <TrackedLink className="btn" href={profile.resumePath} external event="resume_open">
          Open in new tab
        </TrackedLink>
      </div>

      <div className="card no-print" style={{ marginBottom: 48 }}>
        <object data={`${profile.resumePath}#view=FitH`} type="application/pdf" width="100%" style={{ height: "min(80vh, 900px)", display: "block" }} aria-label="Resume PDF preview">
          <div style={{ padding: 24 }} className="muted">
            Your browser cannot show PDFs inline. Use the download button above.
          </div>
        </object>
      </div>

      <section className="sec" style={{ paddingBottom: 72 }}>
        <span className="lbl">Text version (print friendly)</span>
        <div className="prose" style={{ marginTop: 24 }}>
          <h2>{profile.name}</h2>
          <p>{profile.summary}</p>
          <h2>Education</h2>
          <p>
            {profile.education.institution}, {profile.education.degree}, {profile.education.years}. CGPA {profile.education.cgpa}. HSC {profile.education.hsc}. SSC {profile.education.ssc}.
          </p>
          <h2>Projects</h2>
          {projects.map((p) => (
            <p key={p.slug}>
              <b>{p.name}</b> ({p.stack.join(", ")}). {p.summary}
            </p>
          ))}
          <h2>Leadership and community</h2>
          {timeline
            .filter((t) => t.category !== "Education")
            .map((t) => (
              <p key={t.id}>
                <b>{t.title}</b>, {t.org} ({t.when}). {t.note}
              </p>
            ))}
          <h2>Skills</h2>
          {skills.map((g) => (
            <p key={g.name}>
              <b>{g.name}:</b> {g.items.join(", ")}
            </p>
          ))}
        </div>
      </section>
    </div>
  );
}
