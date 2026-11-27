# jayeshk.dev — setup checklist

This is the practical handoff checklist. You do **not** need every external service to run the website.

## 0. Start the website locally first

In PowerShell, open the project folder:

```powershell
cd path\to\jayeshk-dev
npm install
Copy-Item .env.example .env.local
```

Open `.env.local` in VS Code. For local development, set:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
GITHUB_USERNAME=itsjayeshk
```

Then run:

```powershell
npm run dev
```

Visit <http://localhost:3000>. Pages, project case studies, theme switching, command palette, terminal, resume download and non-provider content work without any API keys.

The first successful `npm install` should create `package-lock.json`. Keep and commit that file; it allows later reproducible installs with `npm ci`.

## 1. Minimum key to make KERNEL answer

Create a Groq account at <https://console.groq.com/> and generate an API key.

Add to `.env.local`:

```env
GROQ_API_KEY=YOUR_GROQ_KEY
GROQ_MODEL=openai/gpt-oss-120b
```

Restart the dev server after changing environment variables. KERNEL can answer from the reviewed local portfolio facts with only this Groq key; Qdrant is not mandatory for the first version.

## 2. Add retrieval (Gemini embeddings + Qdrant)

This is optional, but enables semantic retrieval from the approved Markdown knowledge files.

1. Generate a Gemini API key at <https://aistudio.google.com/app/apikey>.
2. Create a Qdrant Cloud cluster at <https://cloud.qdrant.io/>.
3. Copy the Qdrant cluster URL and API key.
4. Add:

```env
EMBEDDING_API_KEY=YOUR_GOOGLE_AI_STUDIO_KEY
EMBEDDING_MODEL=gemini-embedding-001
QDRANT_URL=https://YOUR-QDRANT-CLUSTER-URL
QDRANT_API_KEY=YOUR_QDRANT_KEY
QDRANT_COLLECTION=jayesh-public-knowledge
```

5. Run the ingestion command from the project folder:

```powershell
npm run ingest
```

It reads only `.md` files inside `knowledge-base/public/`, embeds them, and updates their Qdrant points. To add content, edit or add approved Markdown files there, review them, and run ingestion again. Do not place your private resume copy, phone number, private chats, API keys or other private data in that folder.

## 3. GitHub activity

`GITHUB_USERNAME=itsjayeshk` is already the default. Public profile, public repositories and recent public events can load without a token, subject to GitHub's unauthenticated rate limits.

To enable the contribution calendar and improve rate limits, create a least-privilege GitHub token that can read your user profile and public repository metadata. Add:

```env
GITHUB_TOKEN=YOUR_GITHUB_TOKEN
```

The server filters out private repositories even when a token is configured. The token must never be prefixed with `NEXT_PUBLIC_`.

## 4. Contact form email

The contact form is visible without email configuration, but it will not pretend a message was sent.

1. Create an account at <https://resend.com/>.
2. Create an API key.
3. Verify a domain you own and add the DNS records Resend provides.
4. Use a sender address on that verified domain.
5. Add:

```env
RESEND_API_KEY=re_YOUR_KEY
CONTACT_TO_EMAIL=jayeshkwal2209@gmail.com
CONTACT_FROM_EMAIL=Jayesh Portfolio <hello@YOUR-VERIFIED-DOMAIN>
```

Do not use the example sender until you have replaced it with an address on a verified domain.

## 5. Guestbook persistence and moderation

PostgreSQL is optional. Without `DATABASE_URL`, the guestbook explains that storage is not configured and does not lose or pretend to save entries.

Create a PostgreSQL database (for example, a managed Render PostgreSQL database) and add its connection URL:

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require
```

Create a private moderation token. On a computer with Node.js, run:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the generated value into:

```env
GUESTBOOK_ADMIN_TOKEN=YOUR_RANDOM_TOKEN
```

New notes remain pending. List them with:

```powershell
curl.exe -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3000/api/guestbook/moderate
```

Approve an entry by ID:

```powershell
curl.exe -X PATCH http://localhost:3000/api/guestbook/moderate `
  -H "Authorization: Bearer YOUR_TOKEN" `
  -H "Content-Type: application/json" `
  -d '{"id":"ENTRY_UUID","approved":true}'
```

Keep the moderation token private. There is intentionally no public admin page.

## 6. Add your real social profile URLs

After checking each URL, fill only the profiles you actually use:

```env
NEXT_PUBLIC_LINKEDIN_URL=https://www.linkedin.com/in/YOUR-HANDLE/
NEXT_PUBLIC_LEETCODE_URL=https://leetcode.com/u/YOUR-HANDLE/
NEXT_PUBLIC_CODEFORCES_URL=
NEXT_PUBLIC_CODECHEF_URL=
NEXT_PUBLIC_INSTAGRAM_URL=
NEXT_PUBLIC_DISCORD_URL=
```

Leave unknown URLs blank. The portfolio will not fabricate handles.

## 7. Optional analytics

To enable Umami-compatible analytics, create a website in your analytics provider and fill in:

```env
NEXT_PUBLIC_ANALYTICS_SCRIPT_URL=https://cloud.umami.is/script.js
NEXT_PUBLIC_ANALYTICS_WEBSITE_ID=YOUR_WEBSITE_ID
```

Leave both empty to disable analytics.

## 8. What belongs in Render

Do **not** upload `.env.local` to GitHub. When the repository is connected to Render, add required and optional values through the Render service's Environment tab.

Recommended minimum production environment:

```env
NEXT_PUBLIC_SITE_URL=https://jayeshk.dev
GROQ_API_KEY=YOUR_GROQ_KEY
GROQ_MODEL=openai/gpt-oss-120b
GITHUB_USERNAME=itsjayeshk
```

For RAG add `EMBEDDING_API_KEY`, `EMBEDDING_MODEL`, `QDRANT_URL`, `QDRANT_API_KEY` and `QDRANT_COLLECTION`, then run `npm run ingest` locally against the same Qdrant collection or through a secure one-off environment.

For other features add `DATABASE_URL`, `GUESTBOOK_ADMIN_TOKEN`, `RESEND_API_KEY`, `CONTACT_TO_EMAIL` and `CONTACT_FROM_EMAIL` only when those services are ready. Add actual social URLs and optional analytics variables as needed.

### Render service settings

- Service type: **Node Web Service**
- Runtime: **Node**
- Node version: **22.16.0** (also pinned in `.nvmrc` and `render.yaml`)
- Build command for the initial deploy before a lockfile exists: `npm install --no-audit && npm run build`
- After `package-lock.json` is committed: `npm ci && npm run build`
- Start command: `npm run start`
- Health check path: `/api/health`
- Region: Singapore in the supplied `render.yaml`

After the web service is created, add `jayeshk.dev` and `www.jayeshk.dev` in Render Custom Domains. Copy the exact DNS records Render shows into your registrar. Wait for Render to verify DNS and enable HTTPS, then confirm `NEXT_PUBLIC_SITE_URL=https://jayeshk.dev` and redeploy.

## 9. Before making the GitHub repository public

- Confirm that `public/resume/Jayesh_Khandelwal_Internship_Resume.pdf` is the resume version you want to make public. It contains your direct contact details.
- Confirm project links and statuses.
- Review all files in `knowledge-base/public/`; KERNEL only indexes this folder.
- Make sure `.env.local` is not staged. `.gitignore` excludes `.env*` except `.env.example`.
- Do not add private repositories, credentials, private messages or unapproved documents.

## 10. Useful commands

```powershell
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
npm run ingest
npm run start
```

Run `npm run ingest` only after the Gemini and Qdrant settings are configured. `npm run start` is for serving the production build after `npm run build`.
