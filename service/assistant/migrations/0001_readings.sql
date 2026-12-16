CREATE TABLE readings (
  session TEXT NOT NULL,
  address TEXT NOT NULL,
  made_at TEXT NOT NULL
);

CREATE INDEX readings_session ON readings (session, made_at);
CREATE INDEX readings_address ON readings (address, made_at);
CREATE INDEX readings_made_at ON readings (made_at);
