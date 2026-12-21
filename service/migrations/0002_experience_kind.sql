-- Lets the table keep experiences. SQLite cannot change a CHECK in place, so the table is rebuilt:
-- every column and every row is copied as it is, and nothing is lost. Run once, in one migration.
CREATE TABLE contributions_next (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('report', 'suggest', 'experience')),
  locale TEXT NOT NULL CHECK (locale IN ('en', 'fr')),
  answers TEXT NOT NULL,
  -- The answers as a maintainer corrected them. What was received stays above.
  edited TEXT,
  email TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'checking', 'published', 'refused')),
  reason TEXT,
  issue INTEGER,
  received_at TEXT NOT NULL,
  -- Set while the public issue is being created, so that two clicks create one.
  claimed_at TEXT,
  decided_at TEXT,
  published_at TEXT,
  -- The erasure counts from this date: a decision always has one, in the one format it compares.
  CHECK ((status = 'pending') = (decided_at IS NULL)),
  CHECK (decided_at = strftime('%Y-%m-%dT%H:%M:%fZ', decided_at)),
  CHECK ((status IN ('checking', 'published')) = (issue IS NOT NULL)),
  CHECK ((status = 'published') = (published_at IS NOT NULL)),
  CHECK ((status = 'refused') = (reason IS NOT NULL))
) STRICT;

INSERT INTO contributions_next (id, kind, locale, answers, edited, email, status, reason, issue, received_at, claimed_at, decided_at, published_at)
SELECT id, kind, locale, answers, edited, email, status, reason, issue, received_at, claimed_at, decided_at, published_at FROM contributions;

DROP TABLE contributions;

ALTER TABLE contributions_next RENAME TO contributions;

CREATE INDEX contributions_by_status ON contributions (status, received_at);
