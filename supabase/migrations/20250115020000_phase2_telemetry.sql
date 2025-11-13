-- Phase 2: Unified Telemetry & Analytics Layer
-- Creates tables for unified telemetry ingestion and normalized alerts

-- Telemetry events table - unified schema for all security telemetry
CREATE TABLE IF NOT EXISTS public.telemetry_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  org_id UUID REFERENCES public.orgs(id) ON DELETE CASCADE,
  engagement_id UUID REFERENCES public.engagements(id) ON DELETE SET NULL,
  job_id UUID REFERENCES public.jobs(id) ON DELETE SET NULL,
  source TEXT NOT NULL, -- e.g., 'zeek', 'suricata', 'osquery', 'atomic-red-team'
  event_type TEXT NOT NULL, -- e.g., 'http_connection', 'alert', 'process', 'test_result'
  payload JSONB NOT NULL DEFAULT '{}', -- Normalized event data
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  -- Indexes for common queries
  CONSTRAINT valid_source CHECK (source IN ('zeek', 'suricata', 'osquery', 'atomic-red-team', 'nmap', 'custom'))
);

-- Normalized alerts table - security alerts from any source
CREATE TABLE IF NOT EXISTS public.normalized_alerts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  telemetry_id UUID REFERENCES public.telemetry_events(id) ON DELETE CASCADE,
  rule_id TEXT, -- Sigma rule ID or custom rule identifier
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  description TEXT NOT NULL,
  title TEXT,
  mapped_mitre JSONB DEFAULT '[]', -- Array of MITRE ATT&CK techniques
  mapped_cwe JSONB DEFAULT '[]', -- Array of CWE identifiers
  source_ip INET,
  dest_ip INET,
  source_port INTEGER,
  dest_port INTEGER,
  hostname TEXT,
  user TEXT,
  process_name TEXT,
  raw_event JSONB DEFAULT '{}', -- Original event for forensic context
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_telemetry_events_org_id ON public.telemetry_events(org_id);
CREATE INDEX IF NOT EXISTS idx_telemetry_events_engagement_id ON public.telemetry_events(engagement_id);
CREATE INDEX IF NOT EXISTS idx_telemetry_events_job_id ON public.telemetry_events(job_id);
CREATE INDEX IF NOT EXISTS idx_telemetry_events_source ON public.telemetry_events(source);
CREATE INDEX IF NOT EXISTS idx_telemetry_events_event_type ON public.telemetry_events(event_type);
CREATE INDEX IF NOT EXISTS idx_telemetry_events_timestamp ON public.telemetry_events(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_telemetry_events_created_at ON public.telemetry_events(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_normalized_alerts_telemetry_id ON public.normalized_alerts(telemetry_id);
CREATE INDEX IF NOT EXISTS idx_normalized_alerts_severity ON public.normalized_alerts(severity);
CREATE INDEX IF NOT EXISTS idx_normalized_alerts_created_at ON public.normalized_alerts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_normalized_alerts_rule_id ON public.normalized_alerts(rule_id);

-- Enable Row Level Security
ALTER TABLE public.telemetry_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.normalized_alerts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for telemetry_events
CREATE POLICY "Users can view telemetry in their org" ON public.telemetry_events
  FOR SELECT USING (
    org_id IS NULL OR
    org_id IN (SELECT org_id FROM public.profiles WHERE user_id = auth.uid())
  );

CREATE POLICY "Authenticated users can insert telemetry" ON public.telemetry_events
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admins can manage all telemetry" ON public.telemetry_events
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin')
  );

-- RLS Policies for normalized_alerts
CREATE POLICY "Users can view alerts in their org" ON public.normalized_alerts
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.telemetry_events te
      WHERE te.id = normalized_alerts.telemetry_id
      AND (te.org_id IS NULL OR te.org_id IN (SELECT org_id FROM public.profiles WHERE user_id = auth.uid()))
    )
  );

CREATE POLICY "Authenticated users can insert alerts" ON public.normalized_alerts
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admins can manage all alerts" ON public.normalized_alerts
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE user_id = auth.uid() AND role = 'admin')
  );

-- Function to normalize telemetry payload structure
CREATE OR REPLACE FUNCTION public.normalize_telemetry_payload(
  p_source TEXT,
  p_event_type TEXT,
  p_raw_payload JSONB
)
RETURNS JSONB AS $$
DECLARE
  normalized JSONB;
BEGIN
  -- Common normalization fields
  normalized := jsonb_build_object(
    'source', p_source,
    'event_type', p_event_type,
    'timestamp', now(),
    'raw', p_raw_payload
  );

  -- Source-specific normalization
  CASE p_source
    WHEN 'zeek' THEN
      -- Extract common Zeek fields
      normalized := normalized || jsonb_build_object(
        'source_ip', p_raw_payload->>'id.orig_h',
        'dest_ip', p_raw_payload->>'id.resp_h',
        'source_port', (p_raw_payload->>'id.orig_p')::integer,
        'dest_port', (p_raw_payload->>'id.resp_p')::integer,
        'protocol', p_raw_payload->>'proto'
      );
    WHEN 'suricata' THEN
      -- Extract Suricata alert fields
      normalized := normalized || jsonb_build_object(
        'alert_signature_id', (p_raw_payload->>'signature_id')::integer,
        'alert_signature', p_raw_payload->>'signature',
        'alert_category', p_raw_payload->>'category',
        'source_ip', p_raw_payload->>'src_ip',
        'dest_ip', p_raw_payload->>'dst_ip'
      );
    WHEN 'osquery' THEN
      -- Extract osquery result fields
      normalized := normalized || jsonb_build_object(
        'hostname', p_raw_payload->>'hostIdentifier',
        'query_name', p_raw_payload->>'name',
        'columns', p_raw_payload->'columns'
      );
    ELSE
      -- For custom sources, keep raw payload
      NULL;
  END CASE;

  RETURN normalized;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

