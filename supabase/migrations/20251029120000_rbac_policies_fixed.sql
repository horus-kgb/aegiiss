-- Enable RLS and add per-user policies
-- This version handles existing policies from the first migration
-- It drops the old "view all" policies and creates more restrictive ones

-- First, drop the existing broad policies from the first migration
DROP POLICY IF EXISTS "Users can view all jobs" ON public.jobs;
DROP POLICY IF EXISTS "Users can create jobs" ON public.jobs;
DROP POLICY IF EXISTS "Job creators can update their jobs" ON public.jobs;

DROP POLICY IF EXISTS "Users can view all projects" ON public.projects;
DROP POLICY IF EXISTS "Users can create projects" ON public.projects;
DROP POLICY IF EXISTS "Project creators can update their projects" ON public.projects;
DROP POLICY IF EXISTS "Admins can manage all projects" ON public.projects;

DROP POLICY IF EXISTS "Users can view all findings" ON public.findings;

DROP POLICY IF EXISTS "Users can view all profiles" ON public.projects;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;

-- Now create the more restrictive per-user policies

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

-- Keep the insert policy from the first migration (it's already restrictive)
-- DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
-- CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Basic not-null/constraint hardening where reasonable
ALTER TABLE IF EXISTS public.jobs
  ALTER COLUMN created_by SET NOT NULL,
  ALTER COLUMN name SET NOT NULL,
  ALTER COLUMN tool SET NOT NULL,
  ALTER COLUMN status SET NOT NULL;

