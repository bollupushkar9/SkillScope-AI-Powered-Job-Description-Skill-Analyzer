/*
# Create analyses table (single-tenant, no auth)

1. New Tables
- `analyses` — stores saved job description skill analyses
  - `id` (uuid, primary key)
  - `job_title` (text, not null) — title extracted or entered for the job
  - `job_description` (text, not null) — the raw job description text
  - `skills` (jsonb, not null) — array of extracted skill objects {name, category, importance}
  - `categories` (jsonb, not null) — summary of skills per category
  - `total_skills` (integer, not null) — count of extracted skills
  - `created_at` (timestamptz, default now())
2. Security
- Enable RLS on `analyses`.
- Allow anon + authenticated CRUD because the data is intentionally shared/public (no sign-in app).
*/

CREATE TABLE IF NOT EXISTS analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_title text NOT NULL,
  job_description text NOT NULL,
  skills jsonb NOT NULL,
  categories jsonb NOT NULL,
  total_skills integer NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_analyses" ON analyses;
CREATE POLICY "anon_select_analyses" ON analyses FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_analyses" ON analyses;
CREATE POLICY "anon_insert_analyses" ON analyses FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_analyses" ON analyses;
CREATE POLICY "anon_update_analyses" ON analyses FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_analyses" ON analyses;
CREATE POLICY "anon_delete_analyses" ON analyses FOR DELETE
  TO anon, authenticated USING (true);
