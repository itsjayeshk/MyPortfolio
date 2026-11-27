import Link from "next/link";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { timeline } from "@/data/experience";
import { posts, readingTime } from "@/data/blog";
import { now } from "@/data/now";
import { getGithubData } from "@/lib/github";
import { getLeetCodeData } from "@/lib/leetcode";
import ProjectCard from "@/components/ui/ProjectCard";
import SectionHead from "@/components/ui/SectionHead";
import Timeline from "@/components/ui/Timeline";
import Reveal from "@/components/ui/Reveal";
import TrackedLink from "@/components/ui/TrackedLink";
import SocialLinks from "@/components/contact/SocialLinks";
import Terminal from "@/components/terminal/Terminal";
import { ContributionGraph, LeetCodePanel, RepoGrid } from "@/components/dashboard/ActivityPanels";

export const revalidate = 3600;

export default async function HomePage() {
  const [github, leetcode] = await Promise.all([getGithubData(), getLeetCodeData()]);
  const featured = projects.filter((p) => p.featured);
  const exploring = [...now.learning, ...now.exploring];

  return (
    <div className="wrap">
      <section className="hero">
        <div className="hero-l">
          {profile.availability.open && (
            <div className="status">
              <i aria-hidden /> {profile.availability.text}
            </div>
          )}
          <h1 className="dm name">
            JAYESH
            <br />
            KHANDELWAL
          </h1>
          <p className="intro">{profile.intro}</p>
          <div className="cta">
            <Link className="btn solid" href="/projects">
              View projects
            </Link>
            <TrackedLink className="btn" href={profile.resumePath} download event="resume_download" props={{ from: "hero" }}>
              Download resume
            </TrackedLink>
            <TrackedLink className="btn" href="/contact" event="contact_click" props={{ from: "hero" }}>
              Contact me
            </TrackedLink>
          </div>
        </div>
        <aside className="hero-r" aria-label="Profile summary">
          {profile.photo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.photo}
              alt={`Portrait of ${profile.name}`}
              width={160}
              height={160}
              style={{ width: 160, height: 160, objectFit: "cover", borderRadius: "50%", border: "1px solid var(--line)", marginBottom: 24, display: "block" }}
            />
          )}
          <div className="spec">
            <div className="spec-h">
              <span className="lbl">Spec sheet</span>
            </div>
            <div className="spec-r"><span className="spec-k">Name</span><span className="spec-v">{profile.name}</span></div>
            <div className="spec-r"><span className="spec-k">Focus</span><span className="spec-v">{profile.role}</span></div>
            <div className="spec-r"><span className="spec-k">Base</span><span className="spec-v">{profile.location}</span></div>
            <div className="spec-r"><span className="spec-k">Studying</span><span className="spec-v">{profile.education.degree}, {profile.education.years}</span></div>
            <div className="spec-r"><span className="spec-k">CGPA</span><span className="spec-v">{profile.education.cgpa}</span></div>
            <div className="spec-r"><span className="spec-k">Languages</span><span className="spec-v">C++, Python, JavaScript, TypeScript, SQL, C, C#</span></div>
          </div>
        </aside>
      </section>

      <Reveal>
        <section className="sec">
          <SectionHead label="About" href="/about" linkLabel="more" />
          <div className="row about">
            <div style={{ flex: "1.2 1 420px", minWidth: 0 }}>
              <h2 className="h2">I build products end to end, from the database to the deploy.</h2>
              <p style={{ marginTop: 24 }}>
                ContestX, a contest calendar for competitive programmers, and Smart Pantry, an AI-assisted pantry app, were both built and deployed independently. I am strongest in C++, Python and TypeScript, with a foundation in data structures, DBMS, REST APIs and system design.
              </p>
            </div>
            <div className="stats">
              <div className="stat"><b>{leetcode.total}</b><span>LeetCode solved</span></div>
              <div className="stat"><b>8.6</b><span>CGPA out of 10</span></div>
              <div className="stat"><b>{projects.length}</b><span>Products deployed</span></div>
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="sec">
          <SectionHead label="Selected projects" href="/projects" />
          {featured.map((p) => (
            <ProjectCard key={p.slug} project={p} detailed />
          ))}
        </section>
      </Reveal>

      <Reveal>
        <section className="sec">
          <SectionHead label="Developer activity" href="/activity" linkLabel="dashboard" />
          <div className="act">
            <LeetCodePanel data={leetcode} />
            <div className="act-r" style={{ padding: 20 }}>
              <span className="lbl" style={{ marginBottom: 16 }}>GitHub / {github.username}</span>
              {github.ok ? (
                <p style={{ margin: "0 0 16px" }}>
                  {github.publicRepos} public repositories{github.followers !== null ? `, ${github.followers} followers` : ""}.
                </p>
              ) : (
                <p className="ph">GitHub data is unavailable right now.</p>
              )}
              <ContributionGraph data={github} />
            </div>
          </div>
          <div style={{ marginTop: 24 }}>
            <RepoGrid data={github} />
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="sec">
          <SectionHead label="Experience" href="/experience" />
          <Timeline items={timeline.slice(0, 4)} />
        </section>
      </Reveal>

      <Reveal>
        <section className="sec">
          <SectionHead label="Currently exploring" href="/now" linkLabel="now" />
          {exploring.length > 0 ? (
            <div className="chips">
              {exploring.map((e) => (
                <span key={e} className="chip">{e}</span>
              ))}
            </div>
          ) : (
            <div className="notice">
              Nothing listed yet. Add items in <span className="mono">src/data/now.ts</span> and they show up here and on the Now page.
            </div>
          )}
        </section>
      </Reveal>

      <Reveal>
        <section className="sec">
          <SectionHead label="Latest articles" href="/blog" />
          <div className="cards">
            {posts.slice(0, 3).map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="post">
                {p.placeholder && <span className="tag">Placeholder template</span>}
                <h3>{p.title}</h3>
                <span className="muted" style={{ fontSize: 15 }}>{p.excerpt}</span>
                <span className="ph">{p.date} &middot; {readingTime(p)} min read</span>
              </Link>
            ))}
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="sec">
          <SectionHead label="Terminal" />
          <Terminal />
        </section>
      </Reveal>

      <Reveal>
        <section className="sec">
          <SectionHead label="Kernel" href="/ask" linkLabel="open" />
          <h2 className="h2">Ask Jayesh&apos;s assistant about his work.</h2>
          <p className="lead">KERNEL answers only from Jayesh&apos;s public information and says so when it cannot confirm something.</p>
          <div className="cta">
            <Link href="/ask" className="btn solid">Open KERNEL</Link>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="sec" id="contact">
          <SectionHead label="Contact" href="/contact" linkLabel="form" />
          <h2 className="dm big">FIND ME AROUND THE INTERNET.</h2>
          <p className="lead">Recruiters, engineers and collaborators are welcome to get in touch.</p>
          <SocialLinks />
        </section>
      </Reveal>
    </div>
  );
}
