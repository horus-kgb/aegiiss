-- Add Professional Tool Manifests
-- Additional tools for comprehensive security toolkit

-- Insert theHarvester tool manifest
INSERT INTO public.tools (id, name, manifest_yaml) VALUES
  (
    '10000000-0000-0000-0000-000000000005',
    'theharvester',
    'name: theharvester
image: laramies/theharvester:latest
command: ["theHarvester", "-d", "{{params.domain}}", "-b", "{{params.sources}}", "-f", "/out/theharvester.xml"]
parameters:
  - name: domain
    type: string
    required: true
    description: Target domain to harvest information from
  - name: sources
    type: string
    default: "all"
    allowed: ["all", "baidu", "bing", "bingapi", "bufferoverun", "censys", "certspotter", "crtsh", "dnsdumpster", "duckduckgo", "exalead", "github-code", "google", "hunter", "intelx", "linkedin", "linkedin_links", "netcraft", "otx", "pastebin", "projectdiscovery", "qwant", "rapiddns", "rocketreach", "securityTrails", "sitedossier", "subdomainfinderc99", "threatcrowd", "trello", "twitter", "urlscan", "vhost", "virustotal", "yahoo", "zoomeye"]
    description: Data sources to use (comma-separated or "all")
  - name: limit
    type: number
    default: 500
    description: Limit number of results per source
output:
  - path: /out/theharvester.xml
    type: xml
    parser: theharvester
safety:
  destructive: false
  requires_lab_mode: false
  resource_limits:
    cpus: "0.5"
    memory: "512m"
    timeout_seconds: 1200'
  )
ON CONFLICT (name) DO UPDATE SET manifest_yaml = EXCLUDED.manifest_yaml;

-- Insert Subfinder tool manifest
INSERT INTO public.tools (id, name, manifest_yaml) VALUES
  (
    '10000000-0000-0000-0000-000000000006',
    'subfinder',
    'name: subfinder
image: projectdiscovery/subfinder:latest
command: ["subfinder", "-d", "{{params.domain}}", "-o", "/out/subfinder.txt", "{{params.options}}"]
parameters:
  - name: domain
    type: string
    required: true
    description: Target domain to discover subdomains for
  - name: all
    type: boolean
    default: false
    description: Use all sources for enumeration
  - name: recursive
    type: boolean
    default: false
    description: Use recursive subdomain enumeration
  - name: sources
    type: string
    default: ""
    description: Comma-separated list of sources to use
  - name: rate_limit
    type: number
    default: 10
    description: Number of requests per second
output:
  - path: /out/subfinder.txt
    type: txt
    parser: subfinder
safety:
  destructive: false
  requires_lab_mode: false
  resource_limits:
    cpus: "0.5"
    memory: "512m"
    timeout_seconds: 600'
  )
ON CONFLICT (name) DO UPDATE SET manifest_yaml = EXCLUDED.manifest_yaml;

-- Insert Masscan tool manifest
INSERT INTO public.tools (id, name, manifest_yaml) VALUES
  (
    '10000000-0000-0000-0000-000000000007',
    'masscan',
    'name: masscan
image: aegis/masscan-runner:1.0.0
command: ["masscan", "{{params.target}}", "-p", "{{params.ports}}", "-oJ", "/out/masscan.json", "{{params.rate}}"]
parameters:
  - name: target
    type: string
    required: true
    description: Target IP address, CIDR range, or hostname
  - name: ports
    type: string
    default: "1-65535"
    description: Port range to scan (e.g., "80,443,8080" or "1-1000")
  - name: rate
    type: string
    default: "1000"
    description: Packet rate (packets per second)
  - name: wait
    type: number
    default: 10
    description: Seconds to wait after receiving last packet
output:
  - path: /out/masscan.json
    type: json
    parser: masscan
safety:
  destructive: false
  requires_lab_mode: false
  resource_limits:
    cpus: "1"
    memory: "1g"
    timeout_seconds: 1800'
  )
ON CONFLICT (name) DO UPDATE SET manifest_yaml = EXCLUDED.manifest_yaml;

-- Insert Suricata tool manifest (IDS)
INSERT INTO public.tools (id, name, manifest_yaml) VALUES
  (
    '10000000-0000-0000-0000-000000000008',
    'suricata',
    'name: suricata
image: jasonish/suricata:latest
command: ["suricata", "-c", "/etc/suricata/suricata.yaml", "-i", "{{params.interface}}", "-l", "/out"]
parameters:
  - name: interface
    type: string
    default: "eth0"
    description: Network interface to monitor
  - name: pcap_file
    type: string
    default: ""
    description: Optional PCAP file to analyze instead of live capture
  - name: rules_file
    type: string
    default: ""
    description: Custom rules file path
output:
  - path: /out/eve.json
    type: json
    parser: suricata
safety:
  destructive: false
  requires_lab_mode: false
  resource_limits:
    cpus: "1"
    memory: "2g"
    timeout_seconds: 3600'
  )
ON CONFLICT (name) DO UPDATE SET manifest_yaml = EXCLUDED.manifest_yaml;

-- Insert Zeek tool manifest (Network Analysis)
INSERT INTO public.tools (id, name, manifest_yaml) VALUES
  (
    '10000000-0000-0000-0000-000000000009',
    'zeek',
    'name: zeek
image: blacktop/zeek:latest
command: ["zeek", "-i", "{{params.interface}}", "-C", "-b", "{{params.pcap_file}}"]
parameters:
  - name: interface
    type: string
    default: "eth0"
    description: Network interface to monitor
  - name: pcap_file
    type: string
    default: ""
    description: Optional PCAP file to analyze instead of live capture
  - name: scripts
    type: string
    default: ""
    description: Comma-separated list of Zeek scripts to load
output:
  - path: /out
    type: log
    parser: zeek
safety:
  destructive: false
  requires_lab_mode: false
  resource_limits:
    cpus: "1"
    memory: "2g"
    timeout_seconds: 3600'
  )
ON CONFLICT (name) DO UPDATE SET manifest_yaml = EXCLUDED.manifest_yaml;

-- Insert Trivy tool manifest (Container Scanning)
INSERT INTO public.tools (id, name, manifest_yaml) VALUES
  (
    '10000000-0000-0000-0000-000000000010',
    'trivy',
    'name: trivy
image: aquasec/trivy:latest
command: ["trivy", "{{params.scan_type}}", "{{params.target}}", "-f", "json", "-o", "/out/trivy.json"]
parameters:
  - name: scan_type
    type: string
    default: "image"
    allowed: ["image", "fs", "repo", "config"]
    description: Type of scan to perform
  - name: target
    type: string
    required: true
    description: Target image, filesystem path, repository, or config file
  - name: severity
    type: string
    default: "UNKNOWN,LOW,MEDIUM,HIGH,CRITICAL"
    allowed: ["UNKNOWN", "LOW", "MEDIUM", "HIGH", "CRITICAL"]
    description: Comma-separated severity levels to report
output:
  - path: /out/trivy.json
    type: json
    parser: trivy
safety:
  destructive: false
  requires_lab_mode: false
  resource_limits:
    cpus: "1"
    memory: "1g"
    timeout_seconds: 1800'
  )
ON CONFLICT (name) DO UPDATE SET manifest_yaml = EXCLUDED.manifest_yaml;

