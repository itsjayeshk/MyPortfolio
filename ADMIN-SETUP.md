# Admin panel setup

1. Copy these files into your repo, keeping the folder structure (they overwrite a few existing files).
2. In Render, open your web service > Environment and add:
   - `ADMIN_PASSWORD` = a long password (10+ characters). Never commit it.
   - `DATABASE_URL` must already be set (the Internal URL works for the deployed service).
3. Commit, push, let Render redeploy.
4. Visit `/admin`, sign in. Tables are created automatically on first save.

What you can edit: Blog (new, edit, hide, restore), Profile, Links, Projects, Skills, Experience, Now, Guestbook approve/delete.
Saved edits go live immediately; "Reset to built-in" returns a section to what is in `src/data`.

Notes
- Photos/screenshots are not uploaded through the panel. Put files in `public/images/` (commit them) and reference `/images/name.png`.
- If the database is unreachable the site falls back to the built-in `src/data` content, so it never goes blank.
- Changing `ADMIN_PASSWORD` signs out all sessions. Login is limited to 6 attempts per 15 minutes per IP.
- Safe to delete the unused old files: `src/components/{site-client,kernel-launcher,activity-dashboard,contact-form,page-transition,icons}.tsx`.
