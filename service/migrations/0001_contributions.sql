-- Contributions and what a maintainer decided. The e-mail has its own column, so that it can be erased alone.
CREATE TABLE contributions (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('report', 'suggest')),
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

CREATE INDEX contributions_by_status ON contributions (status, received_at);

-- Recent sends, to slow a flood down. The sender is a keyed digest, never an address.
CREATE TABLE attempts (
  sender TEXT NOT NULL,
  made_at TEXT NOT NULL
) STRICT;

CREATE INDEX attempts_by_sender ON attempts (sender, made_at);
