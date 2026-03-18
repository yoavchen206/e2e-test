-- ============================================================
-- 0001_initial_schema.down.sql
-- Rollback: drop all tables created in 0001_initial_schema.sql
-- Run via: psql $DATABASE_URL -f this_file.sql
-- ============================================================

DROP TRIGGER IF EXISTS set_resume_sections_updated_at ON resume_sections;
DROP TRIGGER IF EXISTS set_resumes_updated_at ON resumes;
DROP TRIGGER IF EXISTS set_users_updated_at ON users;
DROP FUNCTION IF EXISTS trigger_set_updated_at();

DROP TABLE IF EXISTS ai_feedback;
DROP TABLE IF EXISTS export_jobs;
DROP TABLE IF EXISTS saved_inspiration;
DROP TABLE IF EXISTS inspiration_items;
DROP TABLE IF EXISTS templates;
DROP TABLE IF EXISTS resume_snapshots;
DROP TABLE IF EXISTS resume_sections;
DROP TABLE IF EXISTS resumes;
DROP TABLE IF EXISTS users;
