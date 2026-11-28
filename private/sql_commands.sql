-- ============================================================================
--  jayeshk.dev  |  guestbook SQL commands
-- ============================================================================
--  How to use
--    1. Render dashboard > your PostgreSQL database > Connect.
--    2. Copy the EXTERNAL Database URL (the internal one only works inside Render).
--    3. In a terminal:   psql "PASTE_EXTERNAL_URL_HERE"
--    4. Paste the commands below, one section at a time.
--
--  Never share or commit the database URL. It contains the password.
--  Lines that start with a backslash (\d, \dt, \q) work in psql only.
--  Run commands one at a time. Read the WARNING sections before you run them.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 1. CONNECTION TEST
-- ----------------------------------------------------------------------------
SELECT now();
SELECT current_database(), current_user;


-- ----------------------------------------------------------------------------
-- 2. CREATE THE TABLE  (safe to run more than once)
--    The site also creates this automatically the first time /guestbook loads.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS guestbook_entries (
  id          SERIAL       PRIMARY KEY,
  name        VARCHAR(60)  NOT NULL,
  message     VARCHAR(500) NOT NULL,
  website     VARCHAR(200),
  approved    BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS guestbook_approved_idx
  ON guestbook_entries (approved, created_at DESC);


-- ----------------------------------------------------------------------------
-- 3. INSPECT THE TABLE
-- ----------------------------------------------------------------------------
\dt
\d guestbook_entries

-- Same thing without psql shortcuts:
SELECT column_name, data_type, character_maximum_length, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'guestbook_entries'
ORDER BY ordinal_position;


-- ----------------------------------------------------------------------------
-- 4. REVIEW  (messages waiting for approval)
-- ----------------------------------------------------------------------------
SELECT id, name, message, website, created_at
FROM guestbook_entries
WHERE approved = FALSE
ORDER BY created_at ASC;


-- ----------------------------------------------------------------------------
-- 5. APPROVE  (the message then appears on /guestbook, no redeploy needed)
-- ----------------------------------------------------------------------------
-- Approve one message. Replace 1 with the id from step 4.
UPDATE guestbook_entries SET approved = TRUE WHERE id = 1;

-- Approve several at once.
UPDATE guestbook_entries SET approved = TRUE WHERE id IN (1, 2, 3);

-- Approve everything that is pending.  WARNING: read the messages first.
UPDATE guestbook_entries SET approved = TRUE WHERE approved = FALSE;


-- ----------------------------------------------------------------------------
-- 6. HIDE / REJECT
-- ----------------------------------------------------------------------------
-- Hide an approved message again (keeps it in the database).
UPDATE guestbook_entries SET approved = FALSE WHERE id = 1;

-- Delete one message permanently.
DELETE FROM guestbook_entries WHERE id = 1;

-- Delete several.
DELETE FROM guestbook_entries WHERE id IN (4, 5, 6);

-- Delete every pending message (spam clean-up).  WARNING: permanent.
DELETE FROM guestbook_entries WHERE approved = FALSE;

-- Delete pending messages older than 30 days.
DELETE FROM guestbook_entries
WHERE approved = FALSE AND created_at < NOW() - INTERVAL '30 days';


-- ----------------------------------------------------------------------------
-- 7. VIEW PUBLIC MESSAGES  (exactly what visitors see)
-- ----------------------------------------------------------------------------
SELECT id, name, message, website, created_at
FROM guestbook_entries
WHERE approved = TRUE
ORDER BY created_at DESC
LIMIT 100;

-- Everything, newest first, with status.
SELECT id, name, approved, created_at, LEFT(message, 60) AS preview
FROM guestbook_entries
ORDER BY created_at DESC;

-- The 10 most recent.
SELECT * FROM guestbook_entries ORDER BY created_at DESC LIMIT 10;


-- ----------------------------------------------------------------------------
-- 8. SEARCH AND COUNT
-- ----------------------------------------------------------------------------
-- Find by name or text (case-insensitive).
SELECT id, name, message, approved
FROM guestbook_entries
WHERE name ILIKE '%ash%' OR message ILIKE '%hello%';

-- Totals.
SELECT COUNT(*) AS total FROM guestbook_entries;

SELECT approved, COUNT(*) AS messages
FROM guestbook_entries
GROUP BY approved;

-- Messages per day.
SELECT created_at::date AS day, COUNT(*) AS messages
FROM guestbook_entries
GROUP BY day
ORDER BY day DESC;

-- Entries that include a website.
SELECT id, name, website FROM guestbook_entries WHERE website IS NOT NULL;


-- ----------------------------------------------------------------------------
-- 9. EDIT
-- ----------------------------------------------------------------------------
-- Fix a typo in a message.
UPDATE guestbook_entries SET message = 'Corrected text here' WHERE id = 1;

-- Remove a visitor's website link.
UPDATE guestbook_entries SET website = NULL WHERE id = 1;


-- ----------------------------------------------------------------------------
-- 10. TEST DATA  (optional)
-- ----------------------------------------------------------------------------
-- Add one message that is already approved, to confirm the page works.
INSERT INTO guestbook_entries (name, message, approved)
VALUES ('Test', 'Hello from the database', TRUE);

-- Remove all test rows afterwards.
DELETE FROM guestbook_entries WHERE name = 'Test';


-- ----------------------------------------------------------------------------
-- 11. MAINTENANCE
-- ----------------------------------------------------------------------------
-- Table size.
SELECT pg_size_pretty(pg_total_relation_size('guestbook_entries')) AS size;

-- Reclaim space and refresh statistics.
VACUUM ANALYZE guestbook_entries;


-- ----------------------------------------------------------------------------
-- 12. RESET  (WARNING: deletes ALL guestbook data permanently)
-- ----------------------------------------------------------------------------
-- Empty the table but keep its structure and restart ids from 1.
TRUNCATE TABLE guestbook_entries RESTART IDENTITY;

-- Remove the table completely. The site recreates it on the next /guestbook visit.
DROP TABLE IF EXISTS guestbook_entries;


-- ----------------------------------------------------------------------------
-- 13. OPTIONAL: UUID VERSION OF THE TABLE
--     Only needed if you use the /api/guestbook/moderate route with
--     GUESTBOOK_ADMIN_TOKEN, which expects UUID ids.
--     WARNING: this deletes existing messages. Keep ONE version of the table.
-- ----------------------------------------------------------------------------
-- DROP TABLE IF EXISTS guestbook_entries;
--
-- CREATE TABLE guestbook_entries (
--   id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
--   name        VARCHAR(70)  NOT NULL,
--   message     VARCHAR(700) NOT NULL,
--   website     VARCHAR(200),
--   approved    BOOLEAN      NOT NULL DEFAULT FALSE,
--   created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
-- );
--
-- With UUID ids, quote the id when you approve by hand:
-- UPDATE guestbook_entries SET approved = TRUE WHERE id = 'PASTE-UUID-HERE';


-- ----------------------------------------------------------------------------
-- 14. LEAVE PSQL
-- ----------------------------------------------------------------------------
\q
