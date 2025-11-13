-- Enable RLS and add per-user policies (NO WARNINGS VERSION)
-- This version only creates policies if they don't exist
-- It doesn't drop anything, so Supabase won't show warnings

-- Jobs policies
DO $$
BEGIN
  -- Enable RLS
  ALTER TABLE IF EXISTS public.jobs ENABLE ROW LEVEL SECURITY;
  
  -- Only create if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'jobs' 
    AND policyname = 'jobs_select_own'
  ) THEN
    CREATE POLICY "jobs_select_own" ON public.jobs
      FOR SELECT USING (created_by = auth.uid());
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'jobs' 
    AND policyname = 'jobs_insert_self'
  ) THEN
    CREATE POLICY "jobs_insert_self" ON public.jobs
      FOR INSERT WITH CHECK (created_by = auth.uid());
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'jobs' 
    AND policyname = 'jobs_update_own'
  ) THEN
    CREATE POLICY "jobs_update_own" ON public.jobs
      FOR UPDATE USING (created_by = auth.uid());
  END IF;
END $$;

-- Projects policies
DO $$
BEGIN
  -- Enable RLS
  ALTER TABLE IF EXISTS public.projects ENABLE ROW LEVEL SECURITY;
  
  -- Only create if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'projects' 
    AND policyname = 'projects_select_own'
  ) THEN
    CREATE POLICY "projects_select_own" ON public.projects
      FOR SELECT USING (created_by = auth.uid());
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'projects' 
    AND policyname = 'projects_insert_self'
  ) THEN
    CREATE POLICY "projects_insert_self" ON public.projects
      FOR INSERT WITH CHECK (created_by = auth.uid());
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'projects' 
    AND policyname = 'projects_update_own'
  ) THEN
    CREATE POLICY "projects_update_own" ON public.projects
      FOR UPDATE USING (created_by = auth.uid());
  END IF;
END $$;

-- Findings policies
DO $$
BEGIN
  -- Enable RLS
  ALTER TABLE IF EXISTS public.findings ENABLE ROW LEVEL SECURITY;
  
  -- Only create if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'findings' 
    AND policyname = 'findings_select_by_job_owner'
  ) THEN
    CREATE POLICY "findings_select_by_job_owner" ON public.findings
      FOR SELECT USING (EXISTS (
        SELECT 1 FROM public.jobs j WHERE j.id = job_id AND j.created_by = auth.uid()
      ));
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'findings' 
    AND policyname = 'findings_insert_by_job_owner'
  ) THEN
    CREATE POLICY "findings_insert_by_job_owner" ON public.findings
      FOR INSERT WITH CHECK (EXISTS (
        SELECT 1 FROM public.jobs j WHERE j.id = job_id AND j.created_by = auth.uid()
      ));
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'findings' 
    AND policyname = 'findings_update_by_job_owner'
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
  -- Enable RLS
  ALTER TABLE IF EXISTS public.profiles ENABLE ROW LEVEL SECURITY;
  
  -- Only create if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'profiles' 
    AND policyname = 'profiles_select_self'
  ) THEN
    CREATE POLICY "profiles_select_self" ON public.profiles
      FOR SELECT USING (user_id = auth.uid());
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'profiles' 
    AND policyname = 'profiles_update_self'
  ) THEN
    CREATE POLICY "profiles_update_self" ON public.profiles
      FOR UPDATE USING (user_id = auth.uid());
  END IF;
END $$;

-- Basic not-null/constraint hardening (only if columns don't already have constraints)
DO $$
BEGIN
  -- Only add NOT NULL if the column doesn't already have it
  IF EXISTS (SELECT 1 FROM information_schema.columns 
             WHERE table_schema = 'public' 
             AND table_name = 'jobs' 
             AND column_name = 'created_by' 
             AND is_nullable = 'YES') THEN
    ALTER TABLE public.jobs ALTER COLUMN created_by SET NOT NULL;
  END IF;
  
  IF EXISTS (SELECT 1 FROM information_schema.columns 
             WHERE table_schema = 'public' 
             AND table_name = 'jobs' 
             AND column_name = 'name' 
             AND is_nullable = 'YES') THEN
    ALTER TABLE public.jobs ALTER COLUMN name SET NOT NULL;
  END IF;
  
  IF EXISTS (SELECT 1 FROM information_schema.columns 
             WHERE table_schema = 'public' 
             AND table_name = 'jobs' 
             AND column_name = 'tool' 
             AND is_nullable = 'YES') THEN
    ALTER TABLE public.jobs ALTER COLUMN tool SET NOT NULL;
  END IF;
  
  IF EXISTS (SELECT 1 FROM information_schema.columns 
             WHERE table_schema = 'public' 
             AND table_name = 'jobs' 
             AND column_name = 'status' 
             AND is_nullable = 'YES') THEN
    ALTER TABLE public.jobs ALTER COLUMN status SET NOT NULL;
  END IF;
END $$;

