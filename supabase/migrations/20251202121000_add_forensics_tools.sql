-- Add Forensics Tool Manifests
-- These will appear under the Defensive → Forensics UI once migrated.

INSERT INTO public.tools (id, name, manifest_yaml) VALUES
  (
    '20000000-0000-0000-0000-000000000001',
    'checkm8-aio',
    'name: checkm8-aio
image: aegis/checkm8-aio-runner:1.0.0
command: ["checkm8-aio", "--device", "{{params.device_id}}", "--output", "/out"]
parameters:
  - name: device_id
    type: string
    required: true
    description: Device identifier or serial number
output:
  - path: /out
    type: txt
    parser: generic
safety:
  destructive: false
  requires_lab_mode: false
  resource_limits:
    cpus: "1"
    memory: "2g"
    timeout_seconds: 3600'
  )
ON CONFLICT (name) DO UPDATE SET manifest_yaml = EXCLUDED.manifest_yaml;


INSERT INTO public.tools (id, name, manifest_yaml) VALUES
  (
    '20000000-0000-0000-0000-000000000002',
    'pymobiledevice3',
    'name: pymobiledevice3
image: aegis/pymobiledevice3-runner:1.0.0
command: ["pymobiledevice3", "lockdown", "info", "-u", "{{params.device_id}}", "--out", "/out/device_info.json"]
parameters:
  - name: device_id
    type: string
    required: true
    description: Device UDID
output:
  - path: /out/device_info.json
    type: json
    parser: generic
safety:
  destructive: false
  requires_lab_mode: false
  resource_limits:
    cpus: "0.5"
    memory: "512m"
    timeout_seconds: 900'
  )
ON CONFLICT (name) DO UPDATE SET manifest_yaml = EXCLUDED.manifest_yaml;


INSERT INTO public.tools (id, name, manifest_yaml) VALUES
  (
    '20000000-0000-0000-0000-000000000003',
    'WhatsAppGDExtractor',
    'name: WhatsAppGDExtractor
image: aegis/whatsappgd-runner:1.0.0
command: ["WhatsAppGDExtractor", "-i", "{{params.backup_path}}", "-o", "/out"]
parameters:
  - name: backup_path
    type: string
    required: true
    description: Path to WhatsApp backup directory or archive
output:
  - path: /out
    type: txt
    parser: generic
safety:
  destructive: false
  requires_lab_mode: false
  resource_limits:
    cpus: "1"
    memory: "2g"
    timeout_seconds: 3600'
  )
ON CONFLICT (name) DO UPDATE SET manifest_yaml = EXCLUDED.manifest_yaml;


INSERT INTO public.tools (id, name, manifest_yaml) VALUES
  (
    '20000000-0000-0000-0000-000000000004',
    'chainbreaker',
    'name: chainbreaker
image: aegis/chainbreaker-runner:1.0.0
command: ["chainbreaker", "-f", "{{params.keychain_path}}", "-o", "/out/keychain_report.json"]
parameters:
  - name: keychain_path
    type: string
    required: true
    description: Path to macOS keychain database
output:
  - path: /out/keychain_report.json
    type: json
    parser: generic
safety:
  destructive: false
  requires_lab_mode: false
  resource_limits:
    cpus: "0.5"
    memory: "512m"
    timeout_seconds: 1800'
  )
ON CONFLICT (name) DO UPDATE SET manifest_yaml = EXCLUDED.manifest_yaml;


INSERT INTO public.tools (id, name, manifest_yaml) VALUES
  (
    '20000000-0000-0000-0000-000000000005',
    'macOSTimeline',
    'name: macOSTimeline
image: aegis/macos-timeline-runner:1.0.0
command: ["macostimeline", "-k", "{{params.knowledgec_db}}", "-o", "/out/timeline.json"]
parameters:
  - name: knowledgec_db
    type: string
    required: true
    description: Path to macOS KnowledgeC.db database
output:
  - path: /out/timeline.json
    type: json
    parser: generic
safety:
  destructive: false
  requires_lab_mode: false
  resource_limits:
    cpus: "0.5"
    memory: "512m"
    timeout_seconds: 1800'
  )
ON CONFLICT (name) DO UPDATE SET manifest_yaml = EXCLUDED.manifest_yaml;


