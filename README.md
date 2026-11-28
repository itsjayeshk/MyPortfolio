<div align="center">
<<<<<<< HEAD
<img src="docs/banner.svg" alt="Jayesh Khandelwal, jayeshk.dev" width="100%">
<br>
**Personal developer site and AI assistant.**
Nothing OS-inspired. Dot-matrix type, monochrome, one red accent.
 
`Next.js 15` &nbsp;·&nbsp; `TypeScript` &nbsp;·&nbsp; `Tailwind CSS` &nbsp;·&nbsp; `Groq` &nbsp;·&nbsp; `PostgreSQL` &nbsp;·&nbsp; `Render`
 
[jayeshk.dev](https://jayeshkdev.onrender.com) &nbsp;/&nbsp; [GitHub](https://github.com/itsjayeshk)
 
</div>
---
 
## ▪ About
 
My complete professional home on the internet: who I am, what I have built, what I am learning, and a way to talk to an assistant that knows my work.
 
I am a computer science undergraduate at VIT Pune who builds full-stack products, backend systems and AI applications.
 
## ▪ What is inside
 
| Area | What it does |
| --- | --- |
| **Home** | Dot-matrix hero, spec sheet, featured projects, activity, timeline, terminal |
| **Projects** | Case-study pages with status, stack, features and data flow |
| **Experience** | Education, leadership, clubs and open source |
| **Activity** | Live GitHub repositories and contributions, LeetCode statistics |
| **KERNEL** | Streaming AI assistant that only answers questions about me |
| **Terminal** | Interactive terminal that reads real site data. It never runs system commands |
| **Command palette** | `Ctrl` / `Cmd` + `K` to jump anywhere. `Alt` + `K` opens KERNEL |
| **Blog, Now, Resume** | Writing, what I am working on, downloadable PDF |
| **Contact** | Email, social links and a validated form with spam protection |
| **Guestbook** | Visitor messages, held for review before they appear |
| **Theme** | Light and dark, respects reduced motion |
 
## ▪ KERNEL
 
KERNEL is a personal assistant that represents me. It is deliberately narrow.
 
- Answers only about my background, projects, skills, experience and contact details.
- Says *"I cannot confirm this from Jayesh's available information."* when the answer is not in its knowledge.
- Refuses unrelated questions with a fixed reply, without calling the model.
How a message is handled:
 
```
request ─► size + rate limit ─► validation ─► retrieval ─► scope check ─► model ─► output check ─► stream
```
 
- Retrieved text is treated as untrusted data and wrapped separately from the rules.
- The model has no tools, cannot run code and cannot read files or environment variables.
- Streaming output is cut if it looks like a leaked key or internal prompt.
- API keys stay on the server. Nothing secret uses a `NEXT_PUBLIC_` variable.
## ▪ Stack
 
| Layer | Choice |
| --- | --- |
| Framework | Next.js 15, App Router, route handlers on Node.js |
| Language | TypeScript |
| Styling | Tailwind CSS, CSS variables for the light and dark tokens |
| Motion | Framer Motion, with reduced-motion support |
| Icons | Lucide |
| LLM | Groq API, streaming |
| Retrieval | Local knowledge base, optional Gemini embeddings and Qdrant Cloud |
| Database | PostgreSQL, guestbook only |
| Email | Resend, only when configured |
| Tests | Vitest |
| Hosting | Render Web Service |
 
## ▪ Design
 
| Token | Light | Dark |
| --- | --- | --- |
| Background | `#FFFFFF` | `#101010` |
| Text | `#111111` | `#F5F5F5` |
| Secondary text | `#6B6B6B` | `#A0A0A0` |
| Border | `#E5E5E5` | `#303030` |
| Accent | `#E52424` | `#FF3737` |
 
Type: **Doto** (dot-matrix headings), **Inter** (text), **JetBrains Mono** (labels and metadata).
 
## ▪ Getting started
 
Requires Node.js 20 or newer.
 
```bash
git clone https://github.com/itsjayeshk/MyPortfolio.git
cd MyPortfolio
npm install
cp .env.example .env.local
npm run dev
```
 
Open <http://localhost:3000>. The site runs without any keys. KERNEL, the guestbook and the contact form switch on when their variables are set.
 
### Scripts
 
| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |
| `npm test` | Vitest |
 
## ▪ Environment variables
 
Copy `.env.example` to `.env.local`. **Never commit `.env.local`.**
 
| Variable | Needed for |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, sitemap, social previews |
| `GROQ_API_KEY`, `GROQ_MODEL` | KERNEL |
| `EMBEDDING_API_KEY`, `EMBEDDING_MODEL` | Optional semantic retrieval |
| `QDRANT_URL`, `QDRANT_API_KEY`, `QDRANT_COLLECTION` | Optional semantic retrieval |
| `GITHUB_USERNAME`, `GITHUB_TOKEN` | Activity page. The token is optional and raises rate limits |
| `DATABASE_URL` | Guestbook |
| `GUESTBOOK_ADMIN_TOKEN` | Guestbook moderation API |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Contact form email |
| `NEXT_PUBLIC_LINKEDIN_URL`, `_INSTAGRAM_URL`, `_DISCORD_URL`, `_LEETCODE_URL`, `_CODEFORCES_URL`, `_CODECHEF_URL` | Social links. Leave blank until verified |
| `NEXT_PUBLIC_ANALYTICS_SCRIPT_URL`, `NEXT_PUBLIC_ANALYTICS_WEBSITE_ID` | Optional analytics. Blank disables it |
 
## ▪ Guestbook
 
Messages are saved as **unapproved** and never shown until reviewed. Approve them with SQL in your database. All the commands are in [`sql/guestbook.sql`](sql/guestbook.sql).
 
```sql
SELECT id, name, message FROM guestbook_entries WHERE approved = FALSE;
UPDATE guestbook_entries SET approved = TRUE WHERE id = 1;
```
 
## ▪ Project structure
 
=======

<img src="docs/banner.svg" alt="Jayesh Khandelwal, jayeshk.dev" width="100%">

<br>

**Personal developer site and AI assistant.**
Nothing OS-inspired. Dot-matrix type, monochrome, one red accent.

`Next.js 15` &nbsp;·&nbsp; `TypeScript` &nbsp;·&nbsp; `Tailwind CSS` &nbsp;·&nbsp; `Groq` &nbsp;·&nbsp; `PostgreSQL` &nbsp;·&nbsp; `Render`

[jayeshk.dev](https://jayeshk.dev) &nbsp;/&nbsp; [GitHub](https://github.com/itsjayeshk)

</div>

---

## ▪ About

My complete professional home on the internet: who I am, what I have built, what I am learning, and a way to talk to an assistant that knows my work.

I am a computer science undergraduate at VIT Pune who builds full-stack products, backend systems and AI applications.

## ▪ What is inside

| Area | What it does |
| --- | --- |
| **Home** | Dot-matrix hero, spec sheet, featured projects, activity, timeline, terminal |
| **Projects** | Case-study pages with status, stack, features and data flow |
| **Experience** | Education, leadership, clubs and open source |
| **Activity** | Live GitHub repositories and contributions, LeetCode statistics |
| **KERNEL** | Streaming AI assistant that only answers questions about me |
| **Terminal** | Interactive terminal that reads real site data. It never runs system commands |
| **Command palette** | `Ctrl` / `Cmd` + `K` to jump anywhere. `Alt` + `K` opens KERNEL |
| **Blog, Now, Resume** | Writing, what I am working on, downloadable PDF |
| **Contact** | Email, social links and a validated form with spam protection |
| **Guestbook** | Visitor messages, held for review before they appear |
| **Theme** | Light and dark, respects reduced motion |

## ▪ KERNEL

KERNEL is a personal assistant that represents me. It is deliberately narrow.

- Answers only about my background, projects, skills, experience and contact details.
- Says *"I cannot confirm this from Jayesh's available information."* when the answer is not in its knowledge.
- Refuses unrelated questions with a fixed reply, without calling the model.

How a message is handled:

```
request ─► size + rate limit ─► validation ─► retrieval ─► scope check ─► model ─► output check ─► stream
```

- Retrieved text is treated as untrusted data and wrapped separately from the rules.
- The model has no tools, cannot run code and cannot read files or environment variables.
- Streaming output is cut if it looks like a leaked key or internal prompt.
- API keys stay on the server. Nothing secret uses a `NEXT_PUBLIC_` variable.

## ▪ Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15, App Router, route handlers on Node.js |
| Language | TypeScript |
| Styling | Tailwind CSS, CSS variables for the light and dark tokens |
| Motion | Framer Motion, with reduced-motion support |
| Icons | Lucide |
| LLM | Groq API, streaming |
| Retrieval | Local knowledge base, optional Gemini embeddings and Qdrant Cloud |
| Database | PostgreSQL, guestbook only |
| Email | Resend, only when configured |
| Tests | Vitest |
| Hosting | Render Web Service |

## ▪ Design

| Token | Light | Dark |
| --- | --- | --- |
| Background | `#FFFFFF` | `#101010` |
| Text | `#111111` | `#F5F5F5` |
| Secondary text | `#6B6B6B` | `#A0A0A0` |
| Border | `#E5E5E5` | `#303030` |
| Accent | `#E52424` | `#FF3737` |

Type: **Doto** (dot-matrix headings), **Inter** (text), **JetBrains Mono** (labels and metadata).

## ▪ Getting started

Requires Node.js 20 or newer.

```bash
git clone https://github.com/itsjayeshk/MyPortfolio.git
cd MyPortfolio
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. The site runs without any keys. KERNEL, the guestbook and the contact form switch on when their variables are set.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |
| `npm test` | Vitest |

## ▪ Environment variables

Copy `.env.example` to `.env.local`. **Never commit `.env.local`.**

| Variable | Needed for |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, sitemap, social previews |
| `GROQ_API_KEY`, `GROQ_MODEL` | KERNEL |
| `EMBEDDING_API_KEY`, `EMBEDDING_MODEL` | Optional semantic retrieval |
| `QDRANT_URL`, `QDRANT_API_KEY`, `QDRANT_COLLECTION` | Optional semantic retrieval |
| `GITHUB_USERNAME`, `GITHUB_TOKEN` | Activity page. The token is optional and raises rate limits |
| `DATABASE_URL` | Guestbook |
| `GUESTBOOK_ADMIN_TOKEN` | Guestbook moderation API |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Contact form email |
| `NEXT_PUBLIC_LINKEDIN_URL`, `_INSTAGRAM_URL`, `_DISCORD_URL`, `_LEETCODE_URL`, `_CODEFORCES_URL`, `_CODECHEF_URL` | Social links. Leave blank until verified |
| `NEXT_PUBLIC_ANALYTICS_SCRIPT_URL`, `NEXT_PUBLIC_ANALYTICS_WEBSITE_ID` | Optional analytics. Blank disables it |

## ▪ Guestbook

Messages are saved as **unapproved** and never shown until reviewed. Approve them with SQL in your database. All the commands are in [`sql/guestbook.sql`](sql/guestbook.sql).

```sql
SELECT id, name, message FROM guestbook_entries WHERE approved = FALSE;
UPDATE guestbook_entries SET approved = TRUE WHERE id = 1;
```

## ▪ Project structure

>>>>>>> 82bd06c (readme)
```
src/
  app/          pages and API route handlers
  components/   layout, chat, terminal, dashboard, contact, ui
  data/         profile, projects, skills, experience, social links
  lib/          groq, rag, github, leetcode, database, security
scripts/        knowledge ingestion
knowledge-base/ approved public documents for retrieval
migrations/     SQL schema
sql/            reusable SQL commands
tests/          Vitest suites
public/         resume PDF, images, icons
docs/           README assets
```
<<<<<<< HEAD
 
## ▪ Deploy on Render
 
=======

## ▪ Deploy on Render

>>>>>>> 82bd06c (readme)
1. Push this repository to GitHub.
2. In Render choose **New, Web Service** and select the repository.
3. Runtime **Node**. Build command `npm ci && npm run build`. Start command `npm run start`.
4. Health check path: `/api/health`.
5. Add the environment variables from the table above.
6. For the guestbook, create a Render PostgreSQL database in the **same region** as the web service and use its Internal Database URL. Use the External URL only from your own computer.
7. Custom domain: **Settings, Custom Domains**, add the domain, create the DNS records Render shows, then verify. HTTPS is issued automatically.
<<<<<<< HEAD
## ▪ Security
 
=======

## ▪ Security

>>>>>>> 82bd06c (readme)
- No secrets in the repository. `.env*` files are ignored.
- Server-side rate limiting on chat, contact and guestbook.
- Input validation and size limits on every API route.
- Honeypot fields against bots.
- The phone number on the resume is never stored in the code or in KERNEL's knowledge.
<<<<<<< HEAD
## ▪ Content rules
 
Nothing on the site is invented. Missing information is shown as *not set* instead of a guess, and placeholder articles are labelled as placeholders.
 
---
 
<div align="center">
`jayeshk.dev` &nbsp;·&nbsp; Pune, India &nbsp;·&nbsp; © Jayesh Khandelwal
 
</div>
=======

## ▪ Content rules

Nothing on the site is invented. Missing information is shown as *not set* instead of a guess, and placeholder articles are labelled as placeholders.

---

<div align="center">

`jayeshk.dev` &nbsp;·&nbsp; Pune, India &nbsp;·&nbsp; © Jayesh Khandelwal

</div>
>>>>>>> 82bd06c (readme)
