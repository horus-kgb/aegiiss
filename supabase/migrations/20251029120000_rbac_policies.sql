-- Enable RLS and add per-user policies
-- Note: Using DROP POLICY IF EXISTS first since CREATE POLICY IF NOT EXISTS is not supported in all PostgreSQL versions

-- Jobs policies
ALTER TABLE IF EXISTS public.jobs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "jobs_select_own" ON public.jobs;
CREATE POLICY "jobs_select_own" ON public.jobs
  FOR SELECT USING (created_by = auth.uid());

DROP POLICY IF EXISTS "jobs_insert_self" ON public.jobs;
CREATE POLICY "jobs_insert_self" ON public.jobs
  FOR INSERT WITH CHECK (created_by = auth.uid());

DROP POLICY IF EXISTS "jobs_update_own" ON public.jobs;
CREATE POLICY "jobs_update_own" ON public.jobs
  FOR UPDATE USING (created_by = auth.uid());

-- Projects policies
ALTER TABLE IF EXISTS public.projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "projects_select_own" ON public.projects;
CREATE POLICY "projects_select_own" ON public.projects
  FOR SELECT USING (created_by = auth.uid());

DROP POLICY IF EXISTS "projects_insert_self" ON public.projects;
CREATE POLICY "projects_insert_self" ON public.projects
  FOR INSERT WITH CHECK (created_by = auth.uid());

DROP POLICY IF EXISTS "projects_update_own" ON public.projects;
CREATE POLICY "projects_update_own" ON public.projects
  FOR UPDATE USING (created_by = auth.uid());

-- Findings policies
ALTER TABLE IF EXISTS public.findings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "findings_select_by_job_owner" ON public.findings;
CREATE POLICY "findings_select_by_job_owner" ON public.findings
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.jobs j WHERE j.id = job_id AND j.created_by = auth.uid()
  ));

DROP POLICY IF EXISTS "findings_insert_by_job_owner" ON public.findings;
CREATE POLICY "findings_insert_by_job_owner" ON public.findings
  FOR INSERT WITH CHECK (EXISTS (
    SELECT 1 FROM public.jobs j WHERE j.id = job_id AND j.created_by = auth.uid()
  ));

DROP POLICY IF EXISTS "findings_update_by_job_owner" ON public.findings;
CREATE POLICY "findings_update_by_job_owner" ON public.findings
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM public.jobs j WHERE j.id = job_id AND j.created_by = auth.uid()
  ));

-- Profiles policies
ALTER TABLE IF EXISTS public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_self" ON public.profiles;
CREATE POLICY "profiles_select_self" ON public.profiles
  FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "profiles_update_self" ON public.profiles;
CREATE POLICY "profiles_update_self" ON public.profiles
  FOR UPDATE USING (user_id = auth.uid());

-- Basic not-null/constraint hardening where reasonable
alter table if exists public.jobs
  alter column created_by set not null,
  alter column name set not null,
  alter column tool set not null,
  alter column status set not null;


