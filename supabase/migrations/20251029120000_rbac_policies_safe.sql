-- Enable RLS and add per-user policies (SAFE VERSION - No DROP statements)
-- This version only creates policies if they don't already exist
-- Use this if you're concerned about the DROP statements

-- Jobs policies
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'jobs' AND policyname = 'jobs_select_own'
  ) THEN
    ALTER TABLE IF EXISTS public.jobs ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "jobs_select_own" ON public.jobs
      FOR SELECT USING (created_by = auth.uid());
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'jobs' AND policyname = 'jobs_insert_self'
  ) THEN
    CREATE POLICY "jobs_insert_self" ON public.jobs
      FOR INSERT WITH CHECK (created_by = auth.uid());
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'jobs' AND policyname = 'jobs_update_own'
  ) THEN
    CREATE POLICY "jobs_update_own" ON public.jobs
      FOR UPDATE USING (created_by = auth.uid());
  END IF;
END $$;

-- Projects policies
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'projects' AND policyname = 'projects_select_own'
  ) THEN
    ALTER TABLE IF EXISTS public.projects ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "projects_select_own" ON public.projects
      FOR SELECT USING (created_by = auth.uid());
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'projects' AND policyname = 'projects_insert_self'
  ) THEN
    CREATE POLICY "projects_insert_self" ON public.projects
      FOR INSERT WITH CHECK (created_by = auth.uid());
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'projects' AND policyname = 'projects_update_own'
  ) THEN
    CREATE POLICY "projects_update_own" ON public.projects
      FOR UPDATE USING (created_by = auth.uid());
  END IF;
END $$;

-- Findings policies
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'findings' AND policyname = 'findings_select_by_job_owner'
  ) THEN
    ALTER TABLE IF EXISTS public.findings ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "findings_select_by_job_owner" ON public.findings
      FOR SELECT USING (EXISTS (
        SELECT 1 FROM public.jobs j WHERE j.id = job_id AND j.created_by = auth.uid()
      ));
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'findings' AND policyname = 'findings_insert_by_job_owner'
  ) THEN
    CREATE POLICY "findings_insert_by_job_owner" ON public.findings
      FOR INSERT WITH CHECK (EXISTS (
        SELECT 1 FROM public.jobs j WHERE j.id = job_id AND j.created_by = auth.uid()
      ));
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'findings' AND policyname = 'findings_update_by_job_owner'
  ) THEN
    CREATE POLICY "findings_update_by_job_owner" ON public.findings
      FOR UPDATE USING (EXISTS (
        SELECT 1 FROM public.jobs j WHERE j.id = job_id AND j.created_by = auth.uid()
      ));
  END IF;
END $$;

-- Profiles policies
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'profiles_select_self'
  ) THEN
    ALTER TABLE IF EXISTS public.profiles ENABLE ROW LEVEL SECURITY;
    CREATE POLICY "profiles_select_self" ON public.profiles
      FOR SELECT USING (user_id = auth.uid());
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles' AND policyname = 'profiles_update_self'
  ) THEN
    CREATE POLICY "profiles_update_self" ON public.profiles
      FOR UPDATE USING (user_id = auth.uid());
  END IF;
END $$;

-- Basic not-null/constraint hardening where reasonable
ALTER TABLE IF EXISTS public.jobs
  ALTER COLUMN created_by SET NOT NULL,
  ALTER COLUMN name SET NOT NULL,
  ALTER COLUMN tool SET NOT NULL,
  ALTER COLUMN status SET NOT NULL;

