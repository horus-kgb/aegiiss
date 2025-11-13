-- Performance indexes for improved query speed
-- This migration adds indexes to frequently queried columns

-- Jobs table indexes
CREATE INDEX IF NOT EXISTS idx_jobs_engagement_id ON public.jobs(engagement_id);
CREATE INDEX IF NOT EXISTS idx_jobs_created_by ON public.jobs(created_by);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON public.jobs(status);
CREATE INDEX IF NOT EXISTS idx_jobs_created_at ON public.jobs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_jobs_tool ON public.jobs(tool);

-- Findings table indexes
CREATE INDEX IF NOT EXISTS idx_findings_job_id ON public.findings(job_id);
CREATE INDEX IF NOT EXISTS idx_findings_severity ON public.findings(severity);
CREATE INDEX IF NOT EXISTS idx_findings_category ON public.findings(category);
CREATE INDEX IF NOT EXISTS idx_findings_created_at ON public.findings(created_at DESC);

-- Engagements table indexes
CREATE INDEX IF NOT EXISTS idx_engagements_project_id ON public.engagements(project_id);
CREATE INDEX IF NOT EXISTS idx_engagements_status ON public.engagements(status);
CREATE INDEX IF NOT EXISTS idx_engagements_created_by ON public.engagements(created_by);
CREATE INDEX IF NOT EXISTS idx_engagements_created_at ON public.engagements(created_at DESC);

-- Projects table indexes
CREATE INDEX IF NOT EXISTS idx_projects_created_by ON public.projects(created_by);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON public.projects(created_at DESC);

-- Workflow runs table indexes
CREATE INDEX IF NOT EXISTS idx_workflow_runs_workflow_id ON public.workflow_runs(workflow_id);
CREATE INDEX IF NOT EXISTS idx_workflow_runs_engagement_id ON public.workflow_runs(engagement_id);
CREATE INDEX IF NOT EXISTS idx_workflow_runs_status ON public.workflow_runs(status);
CREATE INDEX IF NOT EXISTS idx_workflow_runs_created_by ON public.workflow_runs(created_by);

-- Workflows table indexes
CREATE INDEX IF NOT EXISTS idx_workflows_created_by ON public.workflows(created_by);
CREATE INDEX IF NOT EXISTS idx_workflows_created_at ON public.workflows(created_at DESC);

-- Audit logs table indexes
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource_type ON public.audit_logs(resource_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON public.audit_logs(action);

-- Profiles table index (likely already has user_id index from FK, but adding explicit)
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

