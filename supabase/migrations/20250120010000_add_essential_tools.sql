-- Add Essential Tool Manifests
-- Nuclei, SQLMap, and Amass - the three most critical tools after Nmap

-- Insert Nuclei tool manifest
INSERT INTO public.tools (id, name, manifest_yaml) VALUES
  (
    '10000000-0000-0000-0000-000000000002',
    'nuclei',
    'name: nuclei
image: projectdiscovery/nuclei:latest
command: ["nuclei", "-u", "{{params.target}}", "-o", "/out/nuclei.json", "-json", "{{params.templates}}", "{{params.severity}}", "{{params.tags}}"]
parameters:
  - name: target
    type: string
    required: true
    description: Target URL, domain, or IP address
  - name: templates
    type: string
    default: ""
    description: Comma-separated template IDs or paths (e.g., "cves/2023")
  - name: severity
    type: string
    default: ""
    allowed: ["", "info", "low", "medium", "high", "critical"]
    description: Filter by severity level
  - name: tags
    type: string
    default: ""
    description: Comma-separated tags to filter templates (e.g., "xss,sqli")
  - name: rate_limit
    type: number
    default: 150
    description: Maximum requests per second
output:
  - path: /out/nuclei.json
    type: json
    parser: nuclei
safety:
  destructive: false
  requires_lab_mode: false
  resource_limits:
    cpus: "0.5"
    memory: "512m"
    timeout_seconds: 600'
  )
ON CONFLICT (name) DO UPDATE SET manifest_yaml = EXCLUDED.manifest_yaml;

-- Insert SQLMap tool manifest
INSERT INTO public.tools (id, name, manifest_yaml) VALUES
  (
    '10000000-0000-0000-0000-000000000003',
    'sqlmap',
    'name: sqlmap
image: aegis/sqlmap-runner:1.0.0
command: ["sqlmap", "-u", "{{params.url}}", "--batch", "--output-dir=/out", "{{params.options}}"]
parameters:
  - name: url
    type: string
    required: true
    description: Target URL with injection point (e.g., "http://example.com/page?id=1")
  - name: data
    type: string
    default: ""
    description: POST data string (e.g., "id=1&name=test")
  - name: cookie
    type: string
    default: ""
    description: HTTP Cookie header value
  - name: level
    type: number
    default: 1
    allowed: [1, 2, 3, 4, 5]
    description: Level of tests to perform (1-5)
  - name: risk
    type: number
    default: 1
    allowed: [1, 2, 3]
    description: Risk of tests to perform (1-3)
  - name: technique
    type: string
    default: "BEUSTQ"
    allowed: ["B", "E", "U", "S", "T", "Q"]
    description: SQL injection techniques (B=Boolean, E=Error, U=Union, S=Stacked, T=Time-based, Q=Query)
  - name: dbms
    type: string
    default: ""
    description: Force DBMS (e.g., "MySQL", "PostgreSQL", "MSSQL")
output:
  - path: /out
    type: txt
    parser: sqlmap
safety:
  destructive: true
  requires_lab_mode: true
  resource_limits:
    cpus: "1"
    memory: "1g"
    timeout_seconds: 1800'
  )
ON CONFLICT (name) DO UPDATE SET manifest_yaml = EXCLUDED.manifest_yaml;

-- Insert Amass tool manifest
INSERT INTO public.tools (id, name, manifest_yaml) VALUES
  (
    '10000000-0000-0000-0000-000000000004',
    'amass',
    'name: amass
image: caffix/amass:latest
command: ["amass", "enum", "-d", "{{params.domain}}", "-o", "/out/amass.txt", "{{params.options}}"]
parameters:
  - name: domain
    type: string
    required: true
    description: Target domain to enumerate (e.g., "example.com")
  - name: passive
    type: boolean
    default: false
    description: Use passive enumeration mode only
  - name: active
    type: boolean
    default: false
    description: Enable active DNS resolution
  - name: brute
    type: boolean
    default: false
    description: Enable brute forcing subdomains
  - name: wordlist
    type: string
    default: ""
    description: Path to wordlist file for brute forcing
  - name: min_for_recursive
    type: number
    default: 1
    description: Minimum subdomain discoveries before recursive enumeration
  - name: max_depth
    type: number
    default: 1
    description: Maximum depth for recursive enumeration
output:
  - path: /out/amass.txt
    type: txt
    parser: amass
safety:
  destructive: false
  requires_lab_mode: false
  resource_limits:
    cpus: "0.5"
    memory: "512m"
    timeout_seconds: 3600'
  )
ON CONFLICT (name) DO UPDATE SET manifest_yaml = EXCLUDED.manifest_yaml;

