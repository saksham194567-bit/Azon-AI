-- AZON AI production schema (optional).
-- Apply with: psql "$DATABASE_URL" -f server/schema.sql

CREATE TABLE IF NOT EXISTS leads (
  id              TEXT PRIMARY KEY,
  company         TEXT NOT NULL,
  domain          TEXT NOT NULL DEFAULT '',
  industry        TEXT NOT NULL DEFAULT 'Unclassified',
  employees       INTEGER NOT NULL DEFAULT 0,
  country         TEXT NOT NULL DEFAULT 'Unknown',
  contact_name    TEXT,
  title           TEXT,
  email           TEXT,
  email_status    TEXT NOT NULL DEFAULT 'missing'
                  CHECK (email_status IN ('verified','unverified','guessed','missing')),
  score           INTEGER,
  stage           TEXT NOT NULL DEFAULT 'new',
  source          TEXT NOT NULL DEFAULT 'Manual entry',
  verified_fields TEXT[] NOT NULL DEFAULT '{}',
  duplicate_of    TEXT REFERENCES leads(id) ON DELETE SET NULL,
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS leads_stage_idx ON leads (stage);
CREATE INDEX IF NOT EXISTS leads_score_idx ON leads (score DESC);
CREATE UNIQUE INDEX IF NOT EXISTS leads_domain_uniq ON leads (lower(domain)) WHERE domain <> '';

CREATE TABLE IF NOT EXISTS agent_events (
  id         TEXT PRIMARY KEY,
  ts         TIMESTAMPTZ NOT NULL DEFAULT now(),
  agent_id   TEXT NOT NULL,
  type       TEXT NOT NULL,
  status     TEXT NOT NULL,
  message    TEXT NOT NULL,
  task_id    TEXT,
  lead_id    TEXT REFERENCES leads(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS agent_events_ts_idx ON agent_events (ts DESC);

CREATE TABLE IF NOT EXISTS approvals (
  id         TEXT PRIMARY KEY,
  kind       TEXT NOT NULL,
  agent_id   TEXT NOT NULL,
  lead_id    TEXT REFERENCES leads(id) ON DELETE CASCADE,
  subject    TEXT NOT NULL,
  body       TEXT NOT NULL,
  status     TEXT NOT NULL DEFAULT 'pending'
             CHECK (status IN ('pending','approved','rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  decided_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS outreach_log (
  id          TEXT PRIMARY KEY,
  approval_id TEXT REFERENCES approvals(id),
  lead_id     TEXT REFERENCES leads(id),
  provider    TEXT NOT NULL,
  status      TEXT NOT NULL,
  detail      TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
