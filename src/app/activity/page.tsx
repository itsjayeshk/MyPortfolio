import type { Metadata } from "next";
import { getGithubData } from "@/lib/github";
import { getLeetCodeData } from "@/lib/leetcode";
import PageHead from "@/components/ui/PageHead";
import { ContributionGraph, LeetCodePanel, RepoGrid } from "@/components/dashboard/ActivityPanels";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Activity",
  description: "GitHub repositories and contributions and LeetCode statistics for Jayesh Khandelwal.",
  alternates: { canonical: "/activity" },
};

export default async function ActivityPage() {
  const [github, leetcode] = await Promise.all([getGithubData(), getLeetCodeData()]);
  return (
    <div className="wrap">
      <PageHead label="Activity" title="ACTIVITY" lead="Live GitHub data, cached for an hour, plus problem-solving statistics. Nothing here is estimated." />

      <section className="sec">
        <span className="lbl">GitHub / {github.username}</span>
        <div style={{ margin: "24px 0", display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
          {github.avatarUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={github.avatarUrl} alt={`${github.username} on GitHub`} width={64} height={64} style={{ borderRadius: "50%", border: "1px solid var(--line)" }} />
          )}
          <div>
            <a href={github.profileUrl} target="_blank" rel="noopener noreferrer" className="mono" style={{ color: "var(--acc)" }}>
              {github.profileUrl} &#8599;
            </a>
            {github.ok && (
              <div className="ph">
                {github.publicRepos} public repositories &middot; {github.followers} followers
              </div>
            )}
          </div>
        </div>
        <div className="card" style={{ padding: 20, marginBottom: 24 }}>
          <ContributionGraph data={github} />
        </div>
        <RepoGrid data={github} />
      </section>

      <section className="sec">
        <span className="lbl">LeetCode</span>
        <div style={{ marginTop: 24 }}>
          <LeetCodePanel data={leetcode} />
        </div>
        <p className="ph" style={{ marginTop: 16, maxWidth: 640 }}>
          LeetCode has no official public API. The numbers shown here might disappear or show error!
        </p>
      </section>
    </div>
  );
}
