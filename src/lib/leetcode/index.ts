import { profile } from "@/data/profile";

export interface LeetCodeData {
  /** "leetcode" = live from LeetCode's GraphQL endpoint. "resume" = static figure from the resume. */
  source: "leetcode" | "resume";
  username: string | null;
  total: number;
  easy: number | null;
  medium: number | null;
  hard: number | null;
  rating: number | null;
  globalRanking: number | null;
  profileUrl: string | null;
  note?: string;
}

/**
 * LIMITATIONS: LeetCode has no official public API. This uses the same GraphQL endpoint the website uses.
 * It is unofficial, can change or block requests without notice, so results are cached for an hour and the
 * site falls back to the solved count printed on the resume. Set LEETCODE_USERNAME to enable live data.
 */
export async function getLeetCodeData(): Promise<LeetCodeData> {
  const fallback: LeetCodeData = {
    source: "resume",
    username: null,
    total: profile.leetcodeSolved,
    easy: null,
    medium: null,
    hard: null,
    rating: null,
    globalRanking: null,
    profileUrl: null,
    note: "Solved count taken from the resume. Live data needs LEETCODE_USERNAME.",
  };
 const username = process.env.LEETCODE_USERNAME || "itsjayeshk";
  if (!username) return fallback;

  const query = `query userStats($username: String!) {
    matchedUser(username: $username) { submitStatsGlobal { acSubmissionNum { difficulty count } } }
    userContestRanking(username: $username) { rating globalRanking }
  }`;

  try {
    const res = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json", Referer: "https://leetcode.com", "User-Agent": "jayeshk-dev" },
      body: JSON.stringify({ query, variables: { username } }),
      signal: AbortSignal.timeout(6000),
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(String(res.status));
    const json = (await res.json()) as {
      data?: {
        matchedUser?: { submitStatsGlobal: { acSubmissionNum: { difficulty: string; count: number }[] } } | null;
        userContestRanking?: { rating: number; globalRanking: number } | null;
      };
    };
    const nums = json.data?.matchedUser?.submitStatsGlobal.acSubmissionNum;
    if (!nums) throw new Error("no data");
    const get = (d: string) => nums.find((n) => n.difficulty === d)?.count ?? null;
    return {
      source: "leetcode",
      username,
      total: get("All") ?? fallback.total,
      easy: get("Easy"),
      medium: get("Medium"),
      hard: get("Hard"),
      rating: json.data?.userContestRanking ? Math.round(json.data.userContestRanking.rating) : null,
      globalRanking: json.data?.userContestRanking?.globalRanking ?? null,
      profileUrl: `https://leetcode.com/u/${username}/`,
    };
  } catch {
    return { ...fallback, username, profileUrl: `https://leetcode.com/u/${username}/`, note: "Live LeetCode data is unavailable right now. Showing the resume figure." };
  }
}
