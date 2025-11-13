-- Phase 1: Seed Data - Sample orgs, tools, and test data
-- This seed provides example organizations, tool manifests, and sample projects for testing

-- Insert default organizations (for Phase 6 multi-tenancy prep)
INSERT INTO public.orgs (id, name, billing_plan) VALUES
  ('00000000-0000-0000-0000-000000000001', 'Acme Security', 'enterprise'),
  ('00000000-0000-0000-0000-000000000002', 'Demo Corp', 'free')
ON CONFLICT (id) DO NOTHING;

-- Insert Nmap tool manifest
INSERT INTO public.tools (id, name, manifest_yaml) VALUES
  (
    '10000000-0000-0000-0000-000000000001',
    'nmap',
    'name: nmap
image: aegis/nmap-runner:1.0.0
command: ["nmap", "-oX", "/out/nmap.xml", "{{params.flags}}", "{{params.target}}"]
parameters:
  - name: target
    type: string
    required: true
    description: Target IP address or hostname
  - name: ports
    type: string
    default: "1-65535"
    description: Port range to scan
  - name: scan_type
    type: string
    default: "-sV"
    allowed: ["-sS", "-sV", "-sC", "-sS -sV"]
    description: Nmap scan type flags
  - name: timing
    type: string
    default: "T3"
    allowed: ["T0", "T1", "T2", "T3", "T4", "T5"]
    description: Timing template
output:
  - path: /out/nmap.xml
    type: xml
    parser: nmap
safety:
  destructive: false
  requires_lab_mode: false
  resource_limits:
    cpus: "0.5"
    memory: "512m"
    timeout_seconds: 900'
  )
ON CONFLICT (name) DO UPDATE SET manifest_yaml = EXCLUDED.manifest_yaml;

-- Helper function to create a profile for a user if it doesn't exist
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name, role, org_id)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'role', 'viewer')::text,
    NULL -- Will be set manually or via admin interface
  )
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create profile on user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to log audit events (for security tracking)
CREATE OR REPLACE FUNCTION public.log_audit_event(
  p_action TEXT,
  p_resource_type TEXT,
  p_resource_id UUID DEFAULT NULL,
  p_details JSONB DEFAULT '{}'::JSONB
)
RETURNS UUID AS $$
DECLARE
  v_log_id UUID;
BEGIN
  INSERT INTO public.audit_logs (user_id, action, resource_type, resource_id, details)
  VALUES (auth.uid(), p_action, p_resource_type, p_resource_id, p_details)
  RETURNING id INTO v_log_id;
  RETURN v_log_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

