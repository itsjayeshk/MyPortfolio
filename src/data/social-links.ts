import type { SocialLink } from "@/types";
import { profile } from "./profile";

/**
 * Fill in the `url` and `display` fields as you get them. A link with `url: null`
 * renders as "not set" on the site and is skipped by the command palette, terminal and KERNEL.
 */
export const socialLinks: SocialLink[] = [
  { id: "github", label: "GitHub", url: "https://github.com/itsjayeshk", display: "github.com/itsjayeshk" },
  { id: "linkedin", label: "LinkedIn", url: "https://www.linkedin.com/in/jayesh-khandelwal-vit", display: "linkedin.com/in/jayesh-khandelwal-vit" },
  { id: "instagram", label: "Instagram", url: "https://www.instagram.com/jayeshhh_k", display: "instagram.com/jayeshhh_k" },
  { id: "discord", label: "Discord", url: "https://discord.com/users/827535048982265866", display: "discord.com/users/827535048982265866" },
  { id: "leetcode", label: "LeetCode", url: "https://leetcode.com/itsjayeshk", display: "leetcode.com/itsjayeshk" },
  { id: "codeforces", label: "Codeforces", url: "https://codeforces.com/profile/jayeshk229", display: "codeforces.com/profile/jayeshk229" },
  { id: "codechef", label: "CodeChef", url: "https://www.codechef.com/users/each_bowl_99", display: "codechef.com/users/each_bowl_99" },
  { id: "email", label: "Email", url: `mailto:${profile.email}`, display: profile.email },
];

export const getLink = (id: SocialLink["id"]) => socialLinks.find((l) => l.id === id);
