-- Phase 2: Detection Validation Engine
-- Creates tables for detection validation runs, Sigma rules, and validation results

-- Sigma rules table - stores Sigma detection rules in YAML format
CREATE TABLE IF NOT EXISTS public.sigma_rules (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  sigma_yaml TEXT NOT NULL, -- Full Sigma rule YAML
  rule_id TEXT, -- Sigma rule ID (from YAML)
  author TEXT,
  tags JSONB DEFAULT '[]', -- MITRE ATT&CK tags, etc.
  falsepositives JSONB DEFAULT '[]',
  level TEXT CHECK (level IN ('low', 'medium', 'high', 'critical')),
  status TEXT DEFAULT 'experimental' CHECK (status IN ('experimental', 'test', 'stable')),
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  UNIQUE(name)
);

-- Detection validation runs - tracks validation test executions
CREATE TABLE IF NOT EXISTS public.detection_validation_runs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  engagement_id UUID NOT NULL REFERENCES public.engagements(id) ON DELETE CASCADE,
  workflow_id UUID REFERENCES public.workflows(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  
  -- Test configuration
  test_type TEXT NOT NULL CHECK (test_type IN ('atomic-red-team', 'custom', 'sigma-rule')),
  test_config JSONB NOT NULL DEFAULT '{}', -- Test-specific configuration
  
  -- Execution details
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed', 'cancelled')),
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  
  -- Results
  score DECIMAL(5,2) CHECK (score >= 0 AND score <= 100), -- Detection coverage score (0-100%)
  total_ttp_count INTEGER DEFAULT 0, -- Total TTPs tested
  detected_ttp_count INTEGER DEFAULT 0, -- TTPs that were detected
  details JSONB DEFAULT '{}', -- Detailed results: detected_ttps, missed_ttps, false_positives, etc.
  
  -- Metadata
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Validation test results - individual TTP detection results
CREATE TABLE IF NOT EXISTS public.validation_test_results (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  validation_run_id UUID NOT NULL REFERENCES public.detection_validation_runs(id) ON DELETE CASCADE,
  ttp_id TEXT NOT NULL, -- MITRE ATT&CK technique ID (e.g., 'T1003.001')
  ttp_name TEXT,
  test_command TEXT, -- Command that was executed
  expected_detection BOOLEAN NOT NULL, -- Whether this TTP should be detected
  detected BOOLEAN NOT NULL DEFAULT false, -- Whether it was actually detected
  detection_rule_id TEXT, -- Sigma rule or query that detected it
  detection_alert_id UUID REFERENCES public.normalized_alerts(id),
  telemetry_events JSONB DEFAULT '[]', -- Related telemetry events
  execution_time_ms INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_sigma_rules_tags ON public.sigma_rules USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_sigma_rules_created_by ON public.sigma_rules(created_by);
CREATE INDEX IF NOT EXISTS idx_detection_validation_runs_engagement_id ON public.detection_validation_runs(engagement_id);
CREATE INDEX IF NOT EXISTS idx_detection_validation_runs_status ON public.detection_validation_runs(status);
CREATE INDEX IF NOT EXISTS idx_detection_validation_runs_created_at ON public.detection_validation_runs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_validation_test_results_run_id ON public.validation_test_results(validation_run_id);
CREATE INDEX IF NOT EXISTS idx_validation_test_results_ttp_id ON public.validation_test_results(ttp_id);

-- Enable RLS
ALTER TABLE public.sigma_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.detection_validation_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.validation_test_results ENABLE ROW LEVEL SECURITY;

-- RLS Policies for sigma_rules
CREATE POLICY "Users can view all sigma rules" ON public.sigma_rules FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create sigma rules" ON public.sigma_rules FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Users can update own sigma rules" ON public.sigma_rules FOR UPDATE USING (auth.uid() = created_by);
CREATE POLICY "Admins can manage all sigma rules" ON public.sigma_rules FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin')
);

-- RLS Policies for detection_validation_runs
CREATE POLICY "Users can view validation runs in their org" ON public.detection_validation_runs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.engagements e
      JOIN public.projects p ON p.id = e.project_id
      WHERE e.id = detection_validation_runs.engagement_id
      AND (p.org_id IS NULL OR p.org_id IN (SELECT org_id FROM public.profiles WHERE user_id = auth.uid()))
    )
  );

CREATE POLICY "Users can create validation runs" ON public.detection_validation_runs
  FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update own validation runs" ON public.detection_validation_runs
  FOR UPDATE USING (auth.uid() = created_by);

-- RLS Policies for validation_test_results
CREATE POLICY "Users can view test results for accessible runs" ON public.validation_test_results
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.detection_validation_runs dvr
      JOIN public.engagements e ON e.id = dvr.engagement_id
      JOIN public.projects p ON p.id = e.project_id
      WHERE dvr.id = validation_test_results.validation_run_id
      AND (p.org_id IS NULL OR p.org_id IN (SELECT org_id FROM public.profiles WHERE user_id = auth.uid()))
    )
  );

