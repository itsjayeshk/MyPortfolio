-- Guestbook table. Run once, or let the app create it on first use.
CREATE TABLE IF NOT EXISTS guestbook_entries (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(60)  NOT NULL,
  message     VARCHAR(500) NOT NULL,
  website     VARCHAR(200),
  approved    BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS guestbook_approved_idx ON guestbook_entries (approved, created_at DESC);

-- Moderation:
--   SELECT id, name, message, website, created_at FROM guestbook_entries WHERE approved = FALSE ORDER BY created_at;
--   UPDATE guestbook_entries SET approved = TRUE WHERE id = <id>;
--   DELETE FROM guestbook_entries WHERE id = <id>;
