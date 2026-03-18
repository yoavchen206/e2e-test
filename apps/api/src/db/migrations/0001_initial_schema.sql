-- ============================================================
-- 0001_initial_schema.sql
-- Initial database schema for AI Portfolio & Resume Builder
-- Run via: drizzle-kit migrate
-- ============================================================

-- ============================================================
-- USERS TABLE
-- Mirrors Supabase Auth users; extended profile data here
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id              UUID PRIMARY KEY,
  email           TEXT NOT NULL UNIQUE,
  display_name    TEXT,
  avatar_url      TEXT,
  tier            TEXT NOT NULL DEFAULT 'free' CHECK (tier IN ('free', 'pro')),
  export_count    INTEGER NOT NULL DEFAULT 0,
  ai_opt_out      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_users_email
  ON users (email);

CREATE INDEX IF NOT EXISTS idx_users_deleted_at
  ON users (deleted_at)
  WHERE deleted_at IS NOT NULL;


-- ============================================================
-- RESUMES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS resumes (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name            TEXT NOT NULL DEFAULT 'My Resume',
  template_id     TEXT NOT NULL DEFAULT 'T01',
  section_order   TEXT[] NOT NULL DEFAULT ARRAY[
                    'contact','summary','experience','education','skills','projects'
                  ],
  is_deleted      BOOLEAN NOT NULL DEFAULT FALSE,
  deleted_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_resumes_user_id
  ON resumes (user_id);

CREATE INDEX IF NOT EXISTS idx_resumes_user_active
  ON resumes (user_id, is_deleted)
  WHERE is_deleted = FALSE;

CREATE INDEX IF NOT EXISTS idx_resumes_updated_at
  ON resumes (updated_at DESC);


-- ============================================================
-- RESUME SECTIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS resume_sections (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resume_id   UUID NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
  section_key TEXT NOT NULL CHECK (section_key IN (
                'contact','summary','experience','education','skills','projects'
              )),
  content     JSONB NOT NULL DEFAULT '{}',
  version     INTEGER NOT NULL DEFAULT 1,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (resume_id, section_key)
);

CREATE INDEX IF NOT EXISTS idx_resume_sections_resume_id
  ON resume_sections (resume_id);

CREATE INDEX IF NOT EXISTS idx_resume_sections_content_gin
  ON resume_sections USING GIN (content);


-- ============================================================
-- RESUME SNAPSHOTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS resume_snapshots (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resume_id   UUID NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
  snapshot    JSONB NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_snapshots_resume_id
  ON resume_snapshots (resume_id);

CREATE INDEX IF NOT EXISTS idx_snapshots_created_at
  ON resume_snapshots (resume_id, created_at DESC);


-- ============================================================
-- TEMPLATES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS templates (
  id              TEXT PRIMARY KEY,
  name            TEXT NOT NULL,
  style_tags      TEXT[] NOT NULL DEFAULT '{}',
  target_personas TEXT[] NOT NULL DEFAULT '{}',
  tier            TEXT NOT NULL DEFAULT 'free' CHECK (tier IN ('free', 'pro')),
  thumbnail_url   TEXT NOT NULL,
  html_template   TEXT NOT NULL,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order      INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_templates_tier
  ON templates (tier);

CREATE INDEX IF NOT EXISTS idx_templates_active
  ON templates (is_active)
  WHERE is_active = TRUE;


-- ============================================================
-- INSPIRATION ITEMS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS inspiration_items (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title           TEXT,
  description     TEXT,
  category        TEXT NOT NULL,
  image_url       TEXT NOT NULL,
  thumbnail_url   TEXT NOT NULL,
  closest_template_id TEXT REFERENCES templates(id),
  tags            TEXT[] NOT NULL DEFAULT '{}',
  is_published    BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order      INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inspiration_category
  ON inspiration_items (category)
  WHERE is_published = TRUE;

CREATE INDEX IF NOT EXISTS idx_inspiration_published
  ON inspiration_items (is_published, sort_order)
  WHERE is_published = TRUE;

CREATE INDEX IF NOT EXISTS idx_inspiration_tags_gin
  ON inspiration_items USING GIN (tags);


-- ============================================================
-- SAVED INSPIRATION TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS saved_inspiration (
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  inspiration_id  UUID NOT NULL REFERENCES inspiration_items(id) ON DELETE CASCADE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, inspiration_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_inspiration_user
  ON saved_inspiration (user_id, created_at DESC);


-- ============================================================
-- EXPORT JOBS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS export_jobs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  resume_id       UUID NOT NULL REFERENCES resumes(id) ON DELETE CASCADE,
  format          TEXT NOT NULL CHECK (format IN ('pdf', 'png')),
  status          TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','processing','complete','failed')),
  file_url        TEXT,
  file_name       TEXT,
  error_message   TEXT,
  bull_job_id     TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at    TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_export_jobs_user_id
  ON export_jobs (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_export_jobs_status
  ON export_jobs (status)
  WHERE status IN ('pending', 'processing');


-- ============================================================
-- AI FEEDBACK TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS ai_feedback (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  resume_id       UUID REFERENCES resumes(id) ON DELETE SET NULL,
  section_key     TEXT,
  prompt_hash     TEXT NOT NULL,
  rating          SMALLINT NOT NULL CHECK (rating IN (1, -1)),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_feedback_user
  ON ai_feedback (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_ai_feedback_created
  ON ai_feedback (created_at DESC);


-- ============================================================
-- updated_at auto-update trigger function
-- Automatically bumps updated_at on row modification
-- ============================================================
CREATE OR REPLACE FUNCTION trigger_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER set_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

CREATE OR REPLACE TRIGGER set_resumes_updated_at
  BEFORE UPDATE ON resumes
  FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();

CREATE OR REPLACE TRIGGER set_resume_sections_updated_at
  BEFORE UPDATE ON resume_sections
  FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
