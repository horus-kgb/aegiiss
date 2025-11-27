-- Autopilot Module Database Schema
-- Creates tables for scheduled jobs, event triggers, notifications, and audit logs
-- Fully isolated - no modifications to existing tables

-- Scheduled Jobs Table
CREATE TABLE IF NOT EXISTS public.autopilot_scheduled_jobs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  tool TEXT NOT NULL,
  engagement_id UUID NOT NULL REFERENCES public.engagements(id) ON DELETE CASCADE,
  parameters JSONB NOT NULL DEFAULT '{}',
  schedule_type TEXT NOT NULL CHECK (schedule_type IN ('recurring', 'one-time')),
  schedule_cron TEXT,
  schedule_interval TEXT CHECK (schedule_interval IN ('daily', 'weekly', 'monthly')),
  schedule_timezone TEXT,
  schedule_next_run TIMESTAMP WITH TIME ZONE,
  enabled BOOLEAN NOT NULL DEFAULT true,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  last_run TIMESTAMP WITH TIME ZONE,
  next_run TIMESTAMP WITH TIME ZONE,
  run_count INTEGER NOT NULL DEFAULT 0,
  success_count INTEGER NOT NULL DEFAULT 0,
  failure_count INTEGER NOT NULL DEFAULT 0,
  bullmq_job_id TEXT -- Reference to BullMQ job ID
);

-- Event Triggers Table
CREATE TABLE IF NOT EXISTS public.autopilot_event_triggers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  event_type TEXT NOT NULL,
  conditions JSONB NOT NULL DEFAULT '{}',
  actions JSONB NOT NULL DEFAULT '[]',
  enabled BOOLEAN NOT NULL DEFAULT true,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  trigger_count INTEGER NOT NULL DEFAULT 0,
  last_triggered TIMESTAMP WITH TIME ZONE
);

-- Notification Configs Table
CREATE TABLE IF NOT EXISTS public.autopilot_notification_configs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  channels TEXT[] NOT NULL,
  rules JSONB NOT NULL DEFAULT '[]',
  recipients TEXT[] NOT NULL DEFAULT '[]',
  enabled BOOLEAN NOT NULL DEFAULT true,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  sent_count INTEGER NOT NULL DEFAULT 0,
  last_sent TIMESTAMP WITH TIME ZONE
);

-- Audit Logs Table (HMAC-signed)
CREATE TABLE IF NOT EXISTS public.autopilot_audit_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  action TEXT NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  resource_type TEXT NOT NULL CHECK (resource_type IN ('scheduled_job', 'event_trigger', 'notification_config')),
  resource_id UUID NOT NULL,
  details JSONB NOT NULL DEFAULT '{}',
  signature TEXT NOT NULL, -- HMAC signature
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_autopilot_scheduled_jobs_engagement ON public.autopilot_scheduled_jobs(engagement_id);
CREATE INDEX IF NOT EXISTS idx_autopilot_scheduled_jobs_enabled ON public.autopilot_scheduled_jobs(enabled);
CREATE INDEX IF NOT EXISTS idx_autopilot_scheduled_jobs_next_run ON public.autopilot_scheduled_jobs(next_run) WHERE enabled = true;
CREATE INDEX IF NOT EXISTS idx_autopilot_scheduled_jobs_created_by ON public.autopilot_scheduled_jobs(created_by);

CREATE INDEX IF NOT EXISTS idx_autopilot_event_triggers_event_type ON public.autopilot_event_triggers(event_type);
CREATE INDEX IF NOT EXISTS idx_autopilot_event_triggers_enabled ON public.autopilot_event_triggers(enabled);
CREATE INDEX IF NOT EXISTS idx_autopilot_event_triggers_created_by ON public.autopilot_event_triggers(created_by);

CREATE INDEX IF NOT EXISTS idx_autopilot_notification_configs_enabled ON public.autopilot_notification_configs(enabled);
CREATE INDEX IF NOT EXISTS idx_autopilot_notification_configs_created_by ON public.autopilot_notification_configs(created_by);

CREATE INDEX IF NOT EXISTS idx_autopilot_audit_logs_user_id ON public.autopilot_audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_autopilot_audit_logs_resource ON public.autopilot_audit_logs(resource_type, resource_id);
CREATE INDEX IF NOT EXISTS idx_autopilot_audit_logs_created_at ON public.autopilot_audit_logs(created_at);

-- Row Level Security (RLS) Policies
ALTER TABLE public.autopilot_scheduled_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.autopilot_event_triggers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.autopilot_notification_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.autopilot_audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Users can view all, but only manage their own (admins can manage all)
CREATE POLICY "Users can view all scheduled jobs" ON public.autopilot_scheduled_jobs
  FOR SELECT USING (true);

CREATE POLICY "Users can create scheduled jobs" ON public.autopilot_scheduled_jobs
  FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update own scheduled jobs" ON public.autopilot_scheduled_jobs
  FOR UPDATE USING (auth.uid() = created_by OR EXISTS (
    SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "Users can delete own scheduled jobs" ON public.autopilot_scheduled_jobs
  FOR DELETE USING (auth.uid() = created_by OR EXISTS (
    SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin'
  ));

-- Similar policies for event triggers
CREATE POLICY "Users can view all event triggers" ON public.autopilot_event_triggers
  FOR SELECT USING (true);

CREATE POLICY "Users can create event triggers" ON public.autopilot_event_triggers
  FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update own event triggers" ON public.autopilot_event_triggers
  FOR UPDATE USING (auth.uid() = created_by OR EXISTS (
    SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "Users can delete own event triggers" ON public.autopilot_event_triggers
  FOR DELETE USING (auth.uid() = created_by OR EXISTS (
    SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin'
  ));

-- Similar policies for notification configs
CREATE POLICY "Users can view all notification configs" ON public.autopilot_notification_configs
  FOR SELECT USING (true);

CREATE POLICY "Users can create notification configs" ON public.autopilot_notification_configs
  FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update own notification configs" ON public.autopilot_notification_configs
  FOR UPDATE USING (auth.uid() = created_by OR EXISTS (
    SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "Users can delete own notification configs" ON public.autopilot_notification_configs
  FOR DELETE USING (auth.uid() = created_by OR EXISTS (
    SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin'
  ));

-- Audit logs: Users can view their own, admins can view all
CREATE POLICY "Users can view own audit logs" ON public.autopilot_audit_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all audit logs" ON public.autopilot_audit_logs
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin'
  ));

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_autopilot_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_autopilot_scheduled_jobs_updated_at
  BEFORE UPDATE ON public.autopilot_scheduled_jobs
  FOR EACH ROW
  EXECUTE FUNCTION public.update_autopilot_updated_at();

CREATE TRIGGER update_autopilot_event_triggers_updated_at
  BEFORE UPDATE ON public.autopilot_event_triggers
  FOR EACH ROW
  EXECUTE FUNCTION public.update_autopilot_updated_at();

CREATE TRIGGER update_autopilot_notification_configs_updated_at
  BEFORE UPDATE ON public.autopilot_notification_configs
  FOR EACH ROW
  EXECUTE FUNCTION public.update_autopilot_updated_at();

-- Comments
COMMENT ON TABLE public.autopilot_scheduled_jobs IS 'Scheduled and recurring security job configurations';
COMMENT ON TABLE public.autopilot_event_triggers IS 'Event-driven job trigger rules';
COMMENT ON TABLE public.autopilot_notification_configs IS 'Notification channel configurations';
COMMENT ON TABLE public.autopilot_audit_logs IS 'HMAC-signed audit logs for all autopilot actions';

