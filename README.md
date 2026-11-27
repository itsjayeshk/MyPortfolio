# jayeshk.dev

Personal developer site for Jayesh Khandelwal: Nothing OS-inspired design (dot-matrix type, monochrome, red accent), a GitHub and LeetCode dashboard, a blog, a guestbook and KERNEL, a Groq-powered assistant that only talks about Jayesh.

Stack: Next.js 15 (App Router), TypeScript, Tailwind CSS, Framer Motion, Lucide, PostgreSQL (guestbook only), Groq for the LLM.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in what you need
npm run dev                  # http://localhost:3000
```

Checks: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.

## Where to edit content

All content lives in `src/data/`. Nothing is duplicated in components.

| File | What it controls |
| --- | --- |
| `profile.ts` | Name, intro, education, availability badge, resume path |
| `social-links.ts` | Social URLs. `url: null` renders as "not set". Never guess handles |
| `projects.ts` | Projects, status, repo and live URLs, screenshots |
| `experience.ts` | Timeline |
| `skills.ts` | Technologies |
| `now.ts` | The Now page (empty until you fill it) |
| `blog.ts` | Articles. The two present are labelled placeholders |

Replace the resume by overwriting `public/resume/Jayesh_Khandelwal_Resume.pdf`. The phone number on the resume is deliberately not stored anywhere in code or in KERNEL's knowledge.

## KERNEL (Groq)

Set `GROQ_API_KEY` and `GROQ_MODEL` (copy the model id from the Groq console). The key is read only on the server in `src/app/api/chat/route.ts`.

Request pipeline, in order:

1. Body size limit (8 KB), per-IP rate limit (15 per 10 minutes) and a global limit.
2. Validation: roles, message count (12), length (600 chars), control characters stripped.
3. Keyword retrieval over the public knowledge base built from `src/data/`.
4. Scope classifier: injection patterns, API key or environment questions and unrelated topics get the fixed refusal without calling the model.
5. No supporting context means the fixed "I cannot confirm this from Jayesh's available information." reply, without calling the model.
6. Groq call with rules first, retrieved text wrapped as untrusted data, no tools.
7. Output validation: streaming is cut if text contains a key pattern or internal prompt markers.

### Knowledge base and RAG decision

Your public information is small, so KERNEL uses local keyword retrieval over typed data instead of Qdrant and an embeddings API. This is simpler, free and exact. `src/lib/rag/retrieve.ts` is the only file that would change to switch to vector search later (embeddings provider plus Qdrant). The ingestion script, Qdrant client and embeddings provider from the original brief are not built, because they would add cost and moving parts without improving answers at this size.

## Integrations

- **GitHub:** `src/lib/github`. Server-side, cached for an hour. `GITHUB_TOKEN` is optional and only raises rate limits. The contribution graph comes from the third-party `github-contributions-api.jogruber.de`; if it is down the graph shows a notice.
- **LeetCode:** `src/lib/leetcode`. LeetCode has no official API. With `LEETCODE_USERNAME` set it calls LeetCode's unofficial GraphQL endpoint (cached for an hour, may break without notice). Without it the site shows the 471 solved count from the resume and nothing else.
- **Contact form:** sends through Resend only when `RESEND_API_KEY`, `CONTACT_TO_EMAIL` and `CONTACT_FROM_EMAIL` are all set. Otherwise it tells the visitor it is not connected and shows your email. Honeypot field and 3 per hour per IP.
- **Guestbook:** PostgreSQL via `DATABASE_URL`. New messages are stored unapproved and are not shown until you approve them. Schema is in `migrations/001_guestbook.sql` and is also created on first use.
- **Analytics:** Plausible, cookie-free, enabled only if `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` is set. Events: project clicks, resume downloads, contact clicks, KERNEL messages.

### Moderating the guestbook

```sql
SELECT id, name, message, website FROM guestbook_entries WHERE approved = FALSE;
UPDATE guestbook_entries SET approved = TRUE WHERE id = 1;
DELETE FROM guestbook_entries WHERE id = 1;
```

## Features

Routes: `/`, `/about`, `/projects`, `/projects/[slug]`, `/experience`, `/activity`, `/now`, `/blog`, `/blog/[slug]`, `/ask`, `/contact`, `/resume`, `/guestbook`, custom 404, error and loading states, `/api/health`.

Also: command palette (Ctrl or Cmd + K), Alt + K opens KERNEL, interactive terminal on the home page (reads real data only), light and dark themes, reduced-motion support, sitemap, robots, canonical URLs, Open Graph, JSON-LD.

## Deploy on Render

1. Push this folder to a GitHub repository.
2. In Render choose **New, Web Service**, pick the repo (or use **Blueprint** with `render.yaml`).
3. Runtime Node. Build command `npm ci && npm run build`. Start command `npm run start`. Health check path `/api/health`.
4. Add environment variables from `.env.example` (at minimum `NEXT_PUBLIC_SITE_URL`, `GROQ_API_KEY`, `GROQ_MODEL`). Render provides `PORT`; `next start` reads it.
5. For the guestbook, create a Render PostgreSQL instance and paste its internal URL into `DATABASE_URL`.

### Custom domain jayeshk.dev

1. Buy or confirm ownership of `jayeshk.dev`.
2. Render service, **Settings, Custom Domains, Add** `jayeshk.dev` and `www.jayeshk.dev`.
3. At your DNS provider add the records Render shows (usually an `A` record for the apex and a `CNAME` for `www`).
4. Click **Verify** in Render. HTTPS certificates are issued automatically after DNS resolves; check with `curl -I https://jayeshk.dev`.

Nothing has been deployed from this session, and the domain has not been connected.

## What you still need to supply

- Social URLs: LinkedIn, Instagram, Discord, LeetCode, Codeforces, CodeChef
- Project GitHub and live URLs, screenshots and written case-study sections
- A profile photo (not added; none was supplied)
- Groq API key and model name; optionally Resend, Postgres, GitHub token, LeetCode username, Plausible domain
- Details of ShardX, ChaiDocs, Graph Theory Visualizer, 2D Physics Sandbox and the Unity games if you want case studies (they are not in the resume, so they are not listed)
- Real blog posts, Now page content, Development philosophy and goals text on the About page
