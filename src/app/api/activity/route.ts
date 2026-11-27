import { getGithubData } from "@/lib/github";
import { getLeetCodeData } from "@/lib/leetcode";

export const runtime = "nodejs";
export const revalidate = 3600;

export async function GET() {
  const [github, leetcode] = await Promise.all([getGithubData(), getLeetCodeData()]);
  return Response.json({ github, leetcode });
}
