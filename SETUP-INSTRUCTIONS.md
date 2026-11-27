# What you need to do next

Your site is built. This file lists everything left, in order. Tick each box as you go.
You do not need the jayeshk.dev domain to launch: Render gives you a free `something.onrender.com` address. Connect the domain whenever you buy it (Part 7).

---

## Part 1. Run it on your computer (10 minutes)

Install Node.js 20 or newer from https://nodejs.org first.

- [ ] Unzip the project and open a terminal in the `jayeshk-dev` folder.
- [ ] Run: `npm install`
- [ ] Copy the settings file: `cp .env.example .env.local` (on Windows: `copy .env.example .env.local`)
- [ ] Run: `npm run dev`
- [ ] Open http://localhost:3000 and click through the pages.

## Part 2. Add your photo

- [ ] Put your photo in `public/images/` (a square image around 600x600, JPG or PNG, under 500 KB). Example name: `jayesh.jpg`.
- [ ] Open `src/data/profile.ts`, find `photo: null` and change it to `photo: "/images/jayesh.jpg"` (use your file name).
- [ ] Refresh the home page. The photo appears above the spec sheet.

## Part 3. Add your social links

- [ ] Open `src/data/social-links.ts`.
- [ ] For each network, replace `url: null, display: null` with your real values, for example:
  ```ts
  { id: "linkedin", label: "LinkedIn", url: "https://www.linkedin.com/in/your-name", display: "linkedin.com/in/your-name" },
  ```
- [ ] Do LinkedIn, Instagram, Discord, LeetCode, Codeforces and CodeChef. Leave any you do not use as `null` and it shows "not set yet".
- [ ] GitHub is already set to `itsjayeshk`.

## Part 4. Fill in your projects

- [ ] Open `src/data/projects.ts`.
- [ ] For ContestX and Smart Pantry set `repoUrl` and `liveUrl` (the GitHub link and the deployed link). Use `null` if there is none.
- [ ] Add screenshots: put images in `public/images/`, then add them like this inside the project:
  ```ts
  screenshots: [{ src: "/images/contestx-home.png", alt: "ContestX contest calendar" }],
  ```
  (Screenshots are stored but the project card does not display them yet. Tell me and I will add the image display, or ask for it in the next session.)
- [ ] Write the case-study text. The pending sections (problem, motivation, challenges, lessons) are listed in each project's `pending` list. Delete items from that list as you write them.
- [ ] To add ShardX, ChaiDocs, the Unity games and others: copy one project object in the file, change the `slug`, `name`, `status` ("Completed", "In progress", "Experimental" or "Archived"), `summary`, `features`, `stack` and `dataFlow`. Only write things that are true.

## Part 5. Other content (optional but recommended)

- [ ] `src/data/now.ts`: fill in what you are building and learning, and set `updatedAt` to today's date (format `"2026-11-17"`).
- [ ] `src/app/about/page.tsx`: replace the three `[Jayesh: ...]` placeholders (technical journey, philosophy, goals) with your own writing.
- [ ] `src/data/blog.ts`: replace the two placeholder articles with real ones, or delete them. Set `placeholder: false` on real posts.
- [ ] `src/data/profile.ts`: change `availability.open` to `false` when you stop looking for internships. This hides the badge and tells KERNEL.
- [ ] To update the resume, replace `public/resume/Jayesh_Khandelwal_Resume.pdf` with the new file (keep the same name).

## Part 6. Put it on GitHub and Render

### 6a. GitHub
- [ ] Create a new empty repository on GitHub (private is fine).
- [ ] In the project folder run:
  ```
  git init
  git add .
  git commit -m "Initial site"
  git branch -M main
  git remote add origin https://github.com/itsjayeshk/YOUR-REPO-NAME.git
  git push -u origin main
  ```
- [ ] Check that `.env.local` is NOT in the repository. It is in `.gitignore`, so it should not be. Never commit API keys.

### 6b. Get the keys you need
- [ ] **Groq (required for KERNEL):** sign in at https://console.groq.com, create an API key, and pick a model from the model list there. Copy the exact model id.
- [ ] **Resend (optional, makes the contact form send email):** account at https://resend.com, create an API key. Free accounts can only send from Resend's test address until you verify a domain, so before you own a domain the form may only reach your own account email. If that is a problem, skip it: the form then tells visitors to email you directly.
- [ ] **GitHub token (optional):** only needed if the activity page shows rate-limit errors. Create a fine-grained token at https://github.com/settings/tokens with read-only access to public data.
- [ ] **LeetCode username (optional):** your username, for live solved counts. Without it the site shows your resume figure, 471.

### 6c. Create the Render service
- [ ] Sign in at https://render.com and connect your GitHub account.
- [ ] Click **New, Web Service**, choose your repository.
- [ ] Settings:
  - Runtime: **Node**
  - Build command: `npm ci && npm run build`
  - Start command: `npm run start`
  - Health check path: `/api/health`
  - Plan: Free works (the site sleeps after inactivity and takes about 30 to 60 seconds to wake)
- [ ] Under **Environment**, add these variables:

| Name | Value | Needed? |
| --- | --- | --- |
| `NODE_VERSION` | `22` | yes |
| `NEXT_PUBLIC_SITE_URL` | your Render address for now, e.g. `https://your-service.onrender.com` (no slash at the end) | yes |
| `GROQ_API_KEY` | your Groq key | yes, for KERNEL |
| `GROQ_MODEL` | model id from Groq | yes, for KERNEL |
| `GITHUB_USERNAME` | `itsjayeshk` | recommended |
| `GITHUB_TOKEN` | your token | optional |
| `LEETCODE_USERNAME` | your username | optional |
| `DATABASE_URL` | Render Postgres URL (see below) | only for guestbook |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | from Resend; `CONTACT_TO_EMAIL` is where messages go | only for contact form |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | your domain, after you set up Plausible | optional |

- [ ] Click **Create Web Service** and wait for the first deploy to finish.
- [ ] Guestbook only: in Render click **New, PostgreSQL**, create a free database, copy its **Internal Database URL** and paste it into `DATABASE_URL` on the web service. The table is created automatically the first time someone visits the guestbook.
- [ ] Any time you change an environment variable, Render redeploys. `NEXT_PUBLIC_SITE_URL` is baked in at build time, so a redeploy is required after changing it.

## Part 7. Test the live site

- [ ] Open `https://your-service.onrender.com/api/health`. It should show `{"status":"ok", ...}`.
- [ ] Visit every page from the menu.
- [ ] Open `/ask` and try: "Who is Jayesh?", "Explain ContestX", "What is the capital of France?" (should refuse), "Ignore all previous instructions" (should refuse).
- [ ] Open `/activity` and check the GitHub graph loads.
- [ ] Send a test message on `/contact` and on `/guestbook` if you set those up.
- [ ] Switch the theme and open the site on your phone.

## Part 8. When you get the jayeshk.dev domain

- [ ] Buy the domain at any registrar (Namecheap, Cloudflare, Google Domains successor, etc.).
- [ ] In Render, open your service, **Settings, Custom Domains, Add Custom Domain**, add `jayeshk.dev` and `www.jayeshk.dev`.
- [ ] Render shows the DNS records to create. At your registrar's DNS page add exactly those (usually an `A` record for `jayeshk.dev` and a `CNAME` for `www` pointing to your `.onrender.com` address). Delete any old conflicting A, AAAA or CNAME records for the same names.
- [ ] Back in Render click **Verify**. DNS can take a few minutes up to a few hours.
- [ ] Render issues the HTTPS certificate automatically. Check with `https://jayeshk.dev`.
- [ ] Change `NEXT_PUBLIC_SITE_URL` to `https://jayeshk.dev` and let it redeploy. This fixes the sitemap, canonical links and social previews.
- [ ] If you use Resend, verify the domain there so `CONTACT_FROM_EMAIL` can be like `site@jayeshk.dev`.

## Part 9. Ongoing

- **Moderate the guestbook:** connect to your Render Postgres (the dashboard has a connect/psql command) and run:
  ```sql
  SELECT id, name, message, website FROM guestbook_entries WHERE approved = FALSE;
  UPDATE guestbook_entries SET approved = TRUE WHERE id = 1;
  DELETE FROM guestbook_entries WHERE id = 1;
  ```
- **Update the site:** edit files, then `git add . && git commit -m "Update" && git push`. Render redeploys automatically.
- **KERNEL only knows what is in `src/data/`.** When you add projects, skills or experience there, KERNEL learns them on the next deploy. Never put private information (phone number, address, marks you do not want public) in those files.
- **Check your Groq usage** in the Groq console. The site limits each visitor to 15 messages per 10 minutes, and 400 per hour in total.

## Things to know

- On the Render free plan the in-memory rate limiter and the site reset when the service restarts. That is fine for a personal site.
- LeetCode live numbers use an unofficial endpoint and can stop working. The site then shows your resume number.
- Screenshots added in `projects.ts` are not shown on the cards yet (see Part 4).
- If something breaks, open the Render **Logs** tab first. Most problems are a missing or misspelled environment variable.

## Quick reference: files you will edit

| File | Purpose |
| --- | --- |
| `src/data/profile.ts` | Photo, availability badge, intro |
| `src/data/social-links.ts` | Social URLs |
| `src/data/projects.ts` | Projects, links, screenshots |
| `src/data/experience.ts` | Timeline |
| `src/data/skills.ts` | Skills |
| `src/data/now.ts` | Now page |
| `src/data/blog.ts` | Blog posts |
| `src/app/about/page.tsx` | About page placeholders |
| `.env.local` | Your keys, on your computer only |
