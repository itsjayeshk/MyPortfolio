
import type { Metadata } from "next";
import PageHead from "@/components/ui/PageHead";
import SkillsGrid from "@/components/ui/SkillsGrid";
import Chips from "@/components/ui/Chips";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description:
    "Get to know Jayesh Khandelwal — a computer science student at VIT Pune interested in backend engineering, distributed systems, AI and software development.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const { profile, now } = await getContent();
  const learning = [...now.learning, ...now.exploring];

  return (
    <div className="wrap">
      <PageHead
        label="About"
        title="ABOUT"
        lead={profile.intro}
      />

      {/* INTRODUCTION */}
      <section className="sec">
        <span className="lbl">Introduction</span>

        <div className="prose" style={{ marginTop: 24 }}>
          <p>{profile.summary}</p>

          <p>
            I enjoy understanding how software works beneath the surface
            from database internals and backend architecture to distributed
            systems and AI powered applications. I am particularly interested
            in building systems that solve practical problems while helping
            me understand the engineering decisions behind them.
          </p>
        </div>
      </section>

      {/* EDUCATION */}
      <section className="sec">
        <span className="lbl">Education</span>

        <div
          className="spec"
          style={{ marginTop: 24, maxWidth: 640 }}
        >
          <div className="spec-r">
            <span className="spec-k">Institution</span>
            <span className="spec-v">
              {profile.education.institution}
            </span>
          </div>

          <div className="spec-r">
            <span className="spec-k">Degree</span>
            <span className="spec-v">
              {profile.education.degree}
            </span>
          </div>

          <div className="spec-r">
            <span className="spec-k">Years</span>
            <span className="spec-v">
              {profile.education.years}
            </span>
          </div>

          <div className="spec-r">
            <span className="spec-k">CGPA</span>
            <span className="spec-v">
              {profile.education.cgpa}
            </span>
          </div>

          <div className="spec-r">
            <span className="spec-k">HSC / SSC</span>
            <span className="spec-v">
              {profile.education.hsc} / {profile.education.ssc}
            </span>
          </div>
        </div>
      </section>

      {/* TECHNICAL JOURNEY */}
      <section className="sec">
        <span className="lbl">My technical journey</span>

        <div className="prose" style={{ marginTop: 24 }}>
          <p>
            My journey into software engineering started with programming
            fundamentals, problem-solving and exploring how applications
            are built. Over time, I moved beyond writing individual
            programs and started building complete projects involving
            databases, APIs, backend systems and AI.
          </p>

          <p>
            At VIT Pune, I have been exploring different areas of computer
            science through coursework, personal projects, competitive
            programming and technical communities.
          </p>

          <p>
            Some of my work includes ContestX, a programming contest
            aggregation and reminder platform; Smart Pantry, an
            AI-assisted inventory management application; and ShardX,
            a project exploring database sharding and data distribution.
          </p>

          <p>
            I have also experimented with Retrieval-Augmented Generation,
            vector databases, graph algorithms, real-time communication
            systems, C++ and game development.
          </p>

          <p>
            I believe the best way to understand engineering concepts
            is to build something with them, encounter real problems,
            and work through the solutions.
          </p>
        </div>
      </section>

      {/* TECHNICAL INTERESTS */}
      <section className="sec">
        <span className="lbl">Areas of interest</span>

        <div className="prose" style={{ marginTop: 24 }}>
          <p>
            I am especially interested in the engineering behind
            reliable, scalable and intelligent software.
          </p>
        </div>

        <div style={{ marginTop: 24 }}>
          <Chips
            items={[
              "Backend Engineering",
              "System Design",
              "Distributed Systems",
              "Database Internals",
              "Data Structures & Algorithms",
              "Competitive Programming",
              "Generative AI",
              "Retrieval-Augmented Generation",
              "AI Agents",
              "Cloud & Infrastructure",
              "Software Engineering",
            ]}
          />
        </div>
      </section>

      {/* TECHNOLOGIES */}
      <section className="sec">
        <span className="lbl">Technologies & tools</span>

        <div style={{ marginTop: 24 }}>
          <SkillsGrid />
        </div>
      </section>

      {/* PROBLEM SOLVING */}
      <section className="sec">
        <span className="lbl">Problem solving</span>

        <div className="prose" style={{ marginTop: 24 }}>
          <p>
            Competitive programming and algorithmic problem-solving
            are an important part of my engineering journey. I regularly
            practice data structures and algorithms, work through
            programming challenges and try to improve how I approach
            unfamiliar problems.
          </p>

          <p>
            My LeetCode profile reflects this ongoing practice, with{" "}
            <strong>{profile.leetcodeSolved} problems solved</strong>.
            I also explore competitive programming through Codeforces
            and other platforms.
          </p>
        </div>
      </section>

      {/* EXPERIENCE & COMMUNITIES */}
      <section className="sec">
        <span className="lbl">Communities & responsibilities</span>

        <div style={{ marginTop: 24 }}>
          {now.ongoing.length > 0 ? (
            <div className="prose">
              {now.ongoing.map((role) => (
                <p key={role}>{role}</p>
              ))}
            </div>
          ) : (
            <p className="prose">
              Exploring opportunities to contribute to technical
              communities and collaborative projects.
            </p>
          )}
        </div>
      </section>

      {/* BEYOND CODE */}
      <section className="sec">
        <span className="lbl">Beyond code</span>

        <div className="prose" style={{ marginTop: 24 }}>
          <p>
            Engineering is only one part of my life. I am also learning
            German, working on maintaining a consistent gym routine,
            and exploring entrepreneurship and startup ideas.
          </p>

          <p>
            I am interested in the intersection of technology and
            business, particularly how software and AI can be used
            to solve real-world problems. I also explore freelance
            opportunities involving AI training and data annotation
            through platforms such as Outlier.
          </p>

          <p>
            Outside academics, I enjoy experimenting with new tools,
            exploring ideas and continuously learning things beyond
            my coursework.
          </p>
        </div>
      </section>

      {/* CURRENT LEARNING */}
      <section className="sec">
        <span className="lbl">Currently learning & exploring</span>

        <div style={{ marginTop: 24 }}>
          {learning.length > 0 ? (
            <Chips items={learning} />
          ) : (
            <p className="prose">
              My current learning interests will be updated here.
            </p>
          )}
        </div>
      </section>

      {/* DEVELOPMENT PHILOSOPHY */}
      <section className="sec">
        <span className="lbl">Development philosophy</span>

        <div className="prose" style={{ marginTop: 24 }}>
          <p>
            I believe in learning by building. I prefer understanding
            the underlying concepts instead of relying on abstractions
            without knowing how they work.
          </p>

          <p>
            I value clean architecture, thoughtful engineering decisions,
            continuous experimentation and solving problems that matter.
            Every project should teach me something new.
          </p>

          <p>
            My goal is not just to write code that works, but to become
            an engineer who understands why it works, how it scales
            and how it can be made better.
          </p>
        </div>
      </section>

      {/* PROFESSIONAL GOALS */}
      <section className="sec">
        <span className="lbl">What I am working towards</span>

        <div className="prose" style={{ marginTop: 24 }}>
          <p>
            I am working towards becoming a strong software engineer
            with a solid foundation in backend development, system
            design, databases and distributed systems.
          </p>

          <p>
            I want to work on challenging engineering problems,
            contribute to meaningful products and gain experience
            building software that can operate at scale.
          </p>

          <p>
            I am also interested in international opportunities,
            research-oriented learning and pursuing higher education
            in Europe in the future.
          </p>

          {profile.availability.open && (
            <p>{profile.availability.text}.</p>
          )}
        </div>
      </section>
    </div>
  );
}
