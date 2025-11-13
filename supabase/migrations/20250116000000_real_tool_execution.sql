-- Real Tool Execution: Authorization Artifacts and Enhanced Safety Controls
-- This migration adds authorization artifacts table and enhances audit logging

-- Authorization artifacts table
-- Stores signed authorization documents for offensive/destructive tool runs
CREATE TABLE IF NOT EXISTS public.authorization_artifacts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  engagement_id UUID NOT NULL REFERENCES public.engagements(id) ON DELETE CASCADE,
  approver_user_id UUID NOT NULL REFERENCES auth.users(id),
  approver_signature TEXT NOT NULL, -- HMAC signature for integrity verification
  signature_algorithm TEXT NOT NULL DEFAULT 'HMAC-SHA256',
  allowed_targets JSONB NOT NULL DEFAULT '[]', -- Array of allowed IPs/hostnames
  allowed_time_window_start TIMESTAMP WITH TIME ZONE NOT NULL,
  allowed_time_window_end TIMESTAMP WITH TIME ZONE NOT NULL,
  allowed_tools JSONB DEFAULT '[]', -- Optional: specific tools allowed (empty = all)
  consent_file_path TEXT, -- Path to uploaded consent/authorization PDF in storage
  consent_file_hash TEXT, -- SHA256 hash of consent file
  metadata JSONB DEFAULT '{}', -- Additional context (target org, legal reference, etc.)
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  
  -- Validation constraints
  CONSTRAINT valid_time_window CHECK (allowed_time_window_end > allowed_time_window_start),
  CONSTRAINT valid_targets_array CHECK (jsonb_typeof(allowed_targets) = 'array')
);

-- Add action_hash to audit_logs for immutability verification
ALTER TABLE public.audit_logs 
  ADD COLUMN IF NOT EXISTS action_hash TEXT;

-- Add index for authorization artifact lookups
CREATE INDEX IF NOT EXISTS idx_authorization_artifacts_engagement_id 
  ON public.authorization_artifacts(engagement_id);
CREATE INDEX IF NOT EXISTS idx_authorization_artifacts_time_window 
  ON public.authorization_artifacts(allowed_time_window_start, allowed_time_window_end);

-- Add index for action_hash in audit logs
CREATE INDEX IF NOT EXISTS idx_audit_logs_action_hash 
  ON public.audit_logs(action_hash);

-- RLS policies for authorization_artifacts
ALTER TABLE public.authorization_artifacts ENABLE ROW LEVEL SECURITY;

-- Users can view authorization artifacts for engagements they can see
CREATE POLICY "Users can view authorization artifacts" 
  ON public.authorization_artifacts FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.engagements 
      WHERE engagements.id = authorization_artifacts.engagement_id
    )
  );

-- Only admins and approvers can create authorization artifacts
CREATE POLICY "Admins and approvers can create authorization artifacts" 
  ON public.authorization_artifacts FOR INSERT 
  WITH CHECK (
    auth.uid() = approver_user_id OR
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- Only admins can update/delete authorization artifacts (immutability)
CREATE POLICY "Admins can update authorization artifacts" 
  ON public.authorization_artifacts FOR UPDATE 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- Function to compute action_hash for audit logs
CREATE OR REPLACE FUNCTION compute_audit_action_hash(
  p_id UUID,
  p_user_id UUID,
  p_action TEXT,
  p_created_at TIMESTAMP WITH TIME ZONE,
  p_secret TEXT
) RETURNS TEXT AS $$
BEGIN
  -- HMAC-SHA256 over {id, user_id, action, created_at} using secret
  -- Note: In production, this secret should come from env var, not hardcoded
  RETURN encode(
    hmac(
      format('%s|%s|%s|%s', p_id, p_user_id, p_action, p_created_at)::bytea,
      p_secret::bytea,
      'sha256'
    ),
    'hex'
  );
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-compute action_hash on audit log insert
-- Note: This requires SUPABASE_SECRET_KEY to be available in database
-- For production, use Supabase Edge Functions or application-level HMAC
CREATE OR REPLACE FUNCTION set_audit_action_hash() RETURNS TRIGGER AS $$
BEGIN
  -- Attempt to get secret from current_setting (set by application)
  -- If not available, leave NULL (application will compute)
  BEGIN
    NEW.action_hash := compute_audit_action_hash(
      NEW.id,
      NEW.user_id,
      NEW.action,
      NEW.created_at,
      current_setting('app.audit_secret', true)
    );
  EXCEPTION WHEN OTHERS THEN
    -- Secret not set - leave NULL for application-level computation
    NEW.action_hash := NULL;
  END;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER audit_logs_compute_hash
  BEFORE INSERT ON public.audit_logs
  FOR EACH ROW
  EXECUTE FUNCTION set_audit_action_hash();

-- Add comment explaining authorization artifact verification
COMMENT ON TABLE public.authorization_artifacts IS 
  'Signed authorization artifacts required before executing destructive or lab-mode tools. ' ||
  'HMAC signature ensures integrity and prevents tampering. ' ||
  'Time windows and allowed targets provide additional safety boundaries.';

COMMENT ON COLUMN public.authorization_artifacts.approver_signature IS 
  'HMAC-SHA256 signature over {engagement_id, approver_user_id, allowed_targets, time_window, secret}. ' ||
  'Verified server-side before job execution.';

