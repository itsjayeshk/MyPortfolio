import { profile } from "@/data/profile";
export const runtime = "nodejs";
export const revalidate = 3600;
export async function GET() {
  const username = process.env.GITHUB_USERNAME || profile.githubUsername;
  const headers: Record<string, string> = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "jayeshk.dev" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  try {
    const [userResponse, repoResponse, eventsResponse, contributionResponse] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers, next: { revalidate: 3600 }, signal: AbortSignal.timeout(9000) }),
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`, { headers, next: { revalidate: 3600 }, signal: AbortSignal.timeout(9000) }),
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=10`, { headers, next: { revalidate: 3600 }, signal: AbortSignal.timeout(9000) }),
      process.env.GITHUB_TOKEN ? fetch("https://api.github.com/graphql", {
        method: "POST", headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ query: "query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount date weekday}}}}}}", variables: { login: username } }),
        next: { revalidate: 3600 }, signal: AbortSignal.timeout(9000),
      }) : Promise.resolve(null),
    ]);
    if (!userResponse.ok || !repoResponse.ok) return Response.json({ error: "GitHub API is temporarily unavailable." }, { status: 502 });
    const user = await userResponse.json();
    const repos = await repoResponse.json();
    let contributions = null;
    if (contributionResponse?.ok) {
      const graph = await contributionResponse.json();
      contributions = graph.data?.user?.contributionsCollection?.contributionCalendar ?? null;
    }
    const eventRows = eventsResponse?.ok ? await eventsResponse.json() : [];
    const events = Array.isArray(eventRows) ? eventRows.slice(0, 8).map((event) => {
      const repository = typeof event.repo?.name === "string" ? event.repo.name : username;
      const action = typeof event.payload?.action === "string" ? event.payload.action : "updated";
      let description = `Activity in ${repository}`;
      if (event.type === "PushEvent") description = `Pushed ${Array.isArray(event.payload?.commits) ? event.payload.commits.length : 0} commit(s) to ${repository}`;
      else if (event.type === "PullRequestEvent") description = `${action} a pull request in ${repository}`;
      else if (event.type === "IssuesEvent") description = `${action} an issue in ${repository}`;
      else if (event.type === "IssueCommentEvent") description = `Commented on an issue in ${repository}`;
      else if (event.type === "CreateEvent") description = `Created ${event.payload?.ref_type || "a repository reference"} in ${repository}`;
      else if (event.type === "WatchEvent") description = `Starred ${repository}`;
      else if (event.type === "ForkEvent") description = `Forked ${repository}`;
      return { id: String(event.id), type: String(event.type || "Activity"), repository, description, created_at: String(event.created_at || "") };
    }) : [];
    return Response.json({
      profile: { avatar_url: user.avatar_url, html_url: user.html_url, public_repos: user.public_repos, followers: user.followers, name: user.name },
      contributions,
      events,
      repos: Array.isArray(repos) ? repos.filter((repo) => !repo.fork && !repo.private).slice(0, 12).map((repo) => ({ name: repo.name, description: repo.description, html_url: repo.html_url, stargazers_count: repo.stargazers_count, forks_count: repo.forks_count, language: repo.language, updated_at: repo.updated_at })) : [],
      source: "GitHub REST API",
    }, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
  } catch {
    return Response.json({ error: "GitHub data could not be fetched. Try the public profile directly." }, { status: 503 });
  }
}
