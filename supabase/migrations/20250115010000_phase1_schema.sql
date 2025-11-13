-- Phase 1: Sandbox - Core Database Schema
-- This migration creates the essential tables for running security tools in Docker containers

-- Organizations table (prepares for multi-tenancy in Phase 6)
CREATE TABLE IF NOT EXISTS public.orgs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  billing_plan TEXT DEFAULT 'free',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- User profiles with org_id (enabled in Phase 6)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'red', 'blue', 'purple', 'viewer')),
  org_id UUID REFERENCES public.orgs(id) ON DELETE SET NULL,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Projects table
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  org_id UUID REFERENCES public.orgs(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Engagements table - defines scope and lab mode for security testing
CREATE TABLE IF NOT EXISTS public.engagements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  scope_yaml TEXT NOT NULL, -- YAML defining allowed targets/IPs
  lab_mode BOOLEAN NOT NULL DEFAULT false, -- Safety flag for destructive operations
  authorization_required BOOLEAN NOT NULL DEFAULT true,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'completed', 'archived')),
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tools table - stores tool manifests (name, Docker image, parameters)
CREATE TABLE IF NOT EXISTS public.tools (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  manifest_yaml TEXT NOT NULL, -- YAML manifest with image, command, params, safety flags
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Jobs table - tracks tool execution
CREATE TABLE IF NOT EXISTS public.jobs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  engagement_id UUID NOT NULL REFERENCES public.engagements(id) ON DELETE CASCADE,
  tool_id UUID REFERENCES public.tools(id) ON DELETE SET NULL,
  tool_name TEXT NOT NULL, -- Denormalized for faster queries
  name TEXT NOT NULL,
  category TEXT NOT NULL, -- e.g., 'recon', 'vuln', 'exploit'
  target TEXT NOT NULL, -- Target IP/hostname/URL
  parameters JSONB NOT NULL DEFAULT '{}', -- Tool-specific parameters
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'completed', 'failed', 'cancelled')),
  progress INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  logs TEXT[], -- Array of log lines (streamed from container)
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Artifacts table - stores output files from tools
CREATE TABLE IF NOT EXISTS public.artifacts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  storage_path TEXT NOT NULL, -- Path in Supabase Storage
  size_bytes BIGINT NOT NULL,
  mime_type TEXT,
  hash_sha256 TEXT, -- For integrity verification
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Findings table - parsed security findings from tool outputs
CREATE TABLE IF NOT EXISTS public.findings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  category TEXT NOT NULL,
  cwe TEXT, -- Common Weakness Enumeration ID
  mitre_attack TEXT, -- MITRE ATT&CK technique
  owasp TEXT, -- OWASP Top 10 category
  nist_csf TEXT, -- NIST Cybersecurity Framework function
  recommended_fix TEXT,
  evidence JSONB DEFAULT '{}', -- Additional evidence/metadata
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Workflows table (used in Phase 3)
CREATE TABLE IF NOT EXISTS public.workflows (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  engagement_id UUID REFERENCES public.engagements(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  yaml_definition TEXT NOT NULL, -- YAML workflow definition
  visual_definition JSONB DEFAULT '{}', -- Optional visual representation
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Workflow runs table (used in Phase 3)
CREATE TABLE IF NOT EXISTS public.workflow_runs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  workflow_id UUID NOT NULL REFERENCES public.workflows(id) ON DELETE CASCADE,
  engagement_id UUID NOT NULL REFERENCES public.engagements(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'running', 'completed', 'failed', 'cancelled')),
  steps JSONB DEFAULT '[]', -- Array of step statuses
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  results JSONB DEFAULT '{}',
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Audit logs table - tracks all security-relevant actions
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL, -- e.g., 'job_created', 'job_killed', 'scope_violation'
  resource_type TEXT NOT NULL, -- e.g., 'job', 'engagement', 'project'
  resource_id UUID,
  details JSONB DEFAULT '{}', -- Additional context
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_jobs_engagement_id ON public.jobs(engagement_id);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON public.jobs(status);
CREATE INDEX IF NOT EXISTS idx_jobs_created_at ON public.jobs(created_at);
CREATE INDEX IF NOT EXISTS idx_findings_job_id ON public.findings(job_id);
CREATE INDEX IF NOT EXISTS idx_findings_severity ON public.findings(severity);
CREATE INDEX IF NOT EXISTS idx_artifacts_job_id ON public.artifacts(job_id);
CREATE INDEX IF NOT EXISTS idx_profiles_org_id ON public.profiles(org_id);
CREATE INDEX IF NOT EXISTS idx_projects_org_id ON public.projects(org_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at);

-- Enable Row Level Security (RLS)
ALTER TABLE public.orgs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.engagements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artifacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.findings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Phase 1 RLS Policies (basic - org isolation added in Phase 6)

-- Profiles: users can view all, update own
CREATE POLICY "Users can view all profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Projects: users can view all, create own, update own
CREATE POLICY "Users can view all projects" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Users can create projects" ON public.projects FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Users can update own projects" ON public.projects FOR UPDATE USING (auth.uid() = created_by);
CREATE POLICY "Admins can manage all projects" ON public.projects FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin')
);

-- Engagements: users can view all, create own, update own
CREATE POLICY "Users can view all engagements" ON public.engagements FOR SELECT USING (true);
CREATE POLICY "Users can create engagements" ON public.engagements FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Users can update own engagements" ON public.engagements FOR UPDATE USING (auth.uid() = created_by);

-- Tools: all authenticated users can view (tools are shared)
CREATE POLICY "Authenticated users can view tools" ON public.tools FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can manage tools" ON public.tools FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin')
);

-- Jobs: users can view all, create own, update own
CREATE POLICY "Users can view all jobs" ON public.jobs FOR SELECT USING (true);
CREATE POLICY "Users can create jobs" ON public.jobs FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Users can update own jobs" ON public.jobs FOR UPDATE USING (auth.uid() = created_by);

-- Artifacts: users can view artifacts for jobs they can see
CREATE POLICY "Users can view artifacts" ON public.artifacts FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.jobs WHERE jobs.id = artifacts.job_id)
);

-- Findings: users can view findings for jobs they can see
CREATE POLICY "Users can view findings" ON public.findings FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.jobs WHERE jobs.id = findings.job_id)
);

-- Workflows: users can view all, create own, update own
CREATE POLICY "Users can view workflows" ON public.workflows FOR SELECT USING (true);
CREATE POLICY "Users can create workflows" ON public.workflows FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Users can update own workflows" ON public.workflows FOR UPDATE USING (auth.uid() = created_by);

-- Workflow runs: users can view all, create own
CREATE POLICY "Users can view workflow runs" ON public.workflow_runs FOR SELECT USING (true);
CREATE POLICY "Users can create workflow runs" ON public.workflow_runs FOR INSERT WITH CHECK (auth.uid() = created_by);

-- Audit logs: admins can view all, users can view own
CREATE POLICY "Users can view own audit logs" ON public.audit_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all audit logs" ON public.audit_logs FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin')
);

-- Orgs: viewable by all authenticated users (Phase 6)
CREATE POLICY "Authenticated users can view orgs" ON public.orgs FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can manage orgs" ON public.orgs FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin')
);

