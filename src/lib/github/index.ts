export interface GithubRepo {
  name: string;
  description: string | null;
  url: string;
  stars: number;
  forks: number;
  language: string | null;
  pushedAt: string;
}

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface GithubData {
  ok: boolean;
  username: string;
  avatarUrl: string | null;
  profileUrl: string;
  publicRepos: number | null;
  followers: number | null;
  repos: GithubRepo[];
  /** Third-party source: github-contributions-api.jogruber.de. Null if unavailable. */
  contributions: ContributionDay[] | null;
  totalContributions: number | null;
  error?: string;
}

const REVALIDATE = 3600;

async function getJson<T>(url: string, headers: Record<string, string> = {}): Promise<T> {
  const res = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(6000),
    next: { revalidate: REVALIDATE },
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return (await res.json()) as T;
}

/** All GitHub calls run on the server. The token is never sent to the browser. */
export async function getGithubData(): Promise<GithubData> {
  const username = process.env.GITHUB_USERNAME || "itsjayeshk";
  const base: GithubData = {
    ok: false,
    username,
    avatarUrl: null,
    profileUrl: `https://github.com/${username}`,
    publicRepos: null,
    followers: null,
    repos: [],
    contributions: null,
    totalContributions: null,
  };

  const headers: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "jayeshk-dev" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  try {
    const [user, repos] = await Promise.all([
      getJson<{ avatar_url: string; public_repos: number; followers: number; html_url: string }>(
        `https://api.github.com/users/${username}`,
        headers,
      ),
      getJson<
        {
          name: string;
          description: string | null;
          html_url: string;
          stargazers_count: number;
          forks_count: number;
          language: string | null;
          pushed_at: string;
          fork: boolean;
        }[]
      >(`https://api.github.com/users/${username}/repos?per_page=100&sort=pushed`, headers),
    ]);

    base.ok = true;
    base.avatarUrl = user.avatar_url;
    base.profileUrl = user.html_url;
    base.publicRepos = user.public_repos;
    base.followers = user.followers;
    base.repos = repos
      .filter((r) => !r.fork)
      .map((r) => ({
        name: r.name,
        description: r.description,
        url: r.html_url,
        stars: r.stargazers_count,
        forks: r.forks_count,
        language: r.language,
        pushedAt: r.pushed_at,
      }))
      .slice(0, 8);
  } catch (e) {
    base.error = e instanceof Error ? e.message : "GitHub request failed";
    return base;
  }

  try {
    const c = await getJson<{ total: Record<string, number>; contributions: ContributionDay[] }>(
      `https://github-contributions-api.jogruber.de/v4/${username}?y=last`,
    );
    base.contributions = c.contributions;
    base.totalContributions = Object.values(c.total ?? {}).reduce((a, b) => a + b, 0);
  } catch {
    // Contribution graph is optional; the rest of the data is still useful.
  }
  return base;
}
