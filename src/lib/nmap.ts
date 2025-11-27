export interface NmapProfilePreset {
  id: string;
  name: string;
  description: string;
  tags?: string[];
  requiresLabMode?: boolean;
  parameters: Record<string, unknown>;
}

export const DEFAULT_NMAP_PARAMETERS: Record<string, unknown> = {
  // Target Configuration
  target: '',
  target_mode: 'single',
  target_list: '',
  target_file_name: '',
  target_file_content: '',
  
  // Port Configuration
  port_preset: 'top100',
  ports: 'top-ports:100',
  
  // Scan Type Configuration
  scan_types: ['-sS'],
  
  // Timing & Performance
  timing_template: 'T3',
  stats_interval: '15s',
  stats_hosts: '',
  min_rate: '',
  max_rate: '',
  max_parallelism: '',
  min_parallelism: '',
  max_rtt_timeout: '',
  min_rtt_timeout: '',
  initial_rtt_timeout: '',
  max_retries: '',
  host_timeout: '',
  scan_delay: '',
  max_scan_delay: '',
  
  // Host Discovery
  skip_host_discovery: false,
  ping_scan_only: false,
  ping_types: [],
  arp_ping: false,
  disable_arp_ping: false,
  dns_resolution: true,
  system_dns: false,
  dns_servers: '',
  
  // Advanced Scanning
  traceroute: false,
  reason: false,
  packet_trace: false,
  open_only: false,
  version_intensity: '7',
  version_light: false,
  version_all: false,
  osscan_limit: false,
  osscan_guess: false,
  max_os_tries: '',
  
  // Output & Storage Options
  store_raw_artifacts: true,
  attach_to_engagement_report: false,
  save_to_project_artifacts: true,
  
  // Evasion & Stealth (Lab Mode)
  decoy_mode: 'custom',
  mac_vendor: 'custom',
  fragment_packets: false,
  badsum: false,
  randomize_hosts: false,
  ipv6: false,
  
  // NSE Script Engine
  nse_mode: 'none',
  nse_scripts: '',
  script_args: '',
  script_args_file: '',
  script_trace: false,
  
  // Output Configuration
  output_formats: ['xml'],
  verbose: '',
  debug: '',
  append_output: false,
  
  // Exclusions & Filtering
  exclude_targets: '',
  exclude_file: '',
  exclude_ports: '',
  
  // Firewall/IDS Evasion (Lab Mode)
  decoys: '',
  spoof_ip: '',
  spoof_mac: '',
  interface: '',
  source_port: '',
  data_length: '',
  data_string: '',
  ip_options: '',
  ttl: '',
  spoof_mac_vendor: '',
  
  // Fragmentation & Timing Evasion (Lab Mode)
  mtu: '',
  adler32: false,
  
  // Advanced TCP Options (Lab Mode)
  tcp_flags: '',
  tcp_window_size: '',
  tcp_mss: '',
  
  // Miscellaneous
  send_eth: false,
  send_ip: false,
  privileged: false,
  unprivileged: false,
  release_memory: false,
  data_dir: '',
  
  // Pass-through
  additional_flags: '',
  
  // Runtime
  lab_mode_enabled: false,
  dry_run: false,
};

export const BUILT_IN_NMAP_PROFILES: NmapProfilePreset[] = [
  {
    id: 'quick-scan',
    name: 'Quick Scan',
    description: 'Fast SYN scan of top 100 ports with service detection',
    tags: ['quick', 'basic'],
    parameters: {
      port_preset: 'top100',
      ports: 'top-ports:100',
      scan_types: ['-sS', '-sV'],
      timing_template: 'T4',
      nse_mode: 'default',
      output_formats: ['xml', 'normal'],
      stats_interval: '10s',
    },
  },
  {
    id: 'web-recon',
    name: 'Web Recon',
    description: 'Comprehensive web application reconnaissance',
    tags: ['web', 'recon'],
    parameters: {
      port_preset: 'common',
      ports: '22,53,80,88,110,135,139,143,389,443,445,465,587,636,993,995,1433,1521,2049,3306,3389,5432,5631,5900,8080,8443,8000,8888,9000,9090',
      scan_types: ['-sS', '-sV'],
      timing_template: 'T4',
      nse_mode: 'safe',
      nse_scripts: 'http-enum,http-headers,http-methods,http-robots.txt,http-title,ssl-cert,ssl-enum-ciphers',
      output_formats: ['xml', 'normal', 'json'],
      version_intensity: '7',
      traceroute: true,
    },
  },
  {
    id: 'fast-sweep',
    name: 'Fast Sweep',
    description: 'Ping sweep and top 100 ports for network discovery',
    tags: ['fast', 'discovery', 'sweep'],
    parameters: {
      port_preset: 'top100',
      ports: 'top-ports:100',
      scan_types: ['-sS'],
      timing_template: 'T4',
      skip_host_discovery: false,
      output_formats: ['xml'],
      min_rate: '1000',
      randomize_hosts: true,
    },
  },
  {
    id: 'full-audit',
    name: 'Full Audit',
    description: 'Comprehensive security audit with all scan types',
    tags: ['comprehensive', 'audit'],
    parameters: {
      port_preset: 'full',
      ports: '1-65535',
      scan_types: ['-sS', '-sU', '-sV', '-O'],
      timing_template: 'T3',
      nse_mode: 'vuln',
      nse_scripts: 'vuln,safe,default',
      output_formats: ['xml', 'normal', 'json'],
      min_rate: '300',
      max_rate: '1000',
      traceroute: true,
      reason: true,
      version_intensity: '9',
      osscan_guess: true,
      stats_interval: '30s',
    },
  },
  {
    id: 'stealth-red-team',
    name: 'Stealth Red Team',
    description: 'Evasive scan with fragmentation and decoys (Lab Mode)',
    tags: ['stealth', 'evasion', 'red-team'],
    requiresLabMode: true,
    parameters: {
      port_preset: 'top1000',
      ports: 'top-ports:1000',
      scan_types: ['-sS'],
      timing_template: 'T1',
      skip_host_discovery: true,
      fragment_packets: true,
      decoys: 'RND:10',
      randomize_hosts: true,
      output_formats: ['xml'],
      scan_delay: '1s',
      max_scan_delay: '10s',
      data_length: '25',
    },
  },
  {
    id: 'vulnerability-scan',
    name: 'Vulnerability Scan',
    description: 'NSE vulnerability detection with safe scripts',
    tags: ['vulnerability', 'nse'],
    parameters: {
      port_preset: 'top1000',
      ports: 'top-ports:1000',
      scan_types: ['-sS', '-sV'],
      timing_template: 'T3',
      nse_mode: 'vuln',
      nse_scripts: 'vuln,safe,auth,discovery',
      script_args: 'vulns.showall',
      output_formats: ['xml', 'normal', 'json'],
      version_intensity: '8',
      open_only: true,
    },
  },
  {
    id: 'udp-scan',
    name: 'UDP Scan',
    description: 'UDP port scan with common service detection',
    tags: ['udp', 'services'],
    parameters: {
      port_preset: 'custom',
      ports: '53,67,68,69,123,135,137,138,139,161,162,445,500,514,520,631,1434,1900,4500,5353',
      scan_types: ['-sU', '-sV'],
      timing_template: 'T3',
      nse_mode: 'default',
      output_formats: ['xml', 'normal'],
      version_intensity: '6',
      max_retries: '1',
      stats_interval: '60s',
    },
  },
  {
    id: 'os-fingerprint',
    name: 'OS Fingerprint',
    description: 'Operating system detection and fingerprinting',
    tags: ['os-detection', 'fingerprint'],
    parameters: {
      port_preset: 'top100',
      ports: 'top-ports:100',
      scan_types: ['-sS', '-O'],
      timing_template: 'T3',
      nse_mode: 'default',
      output_formats: ['xml', 'normal'],
      osscan_guess: true,
      osscan_limit: false,
      max_os_tries: '3',
      traceroute: true,
    },
  },
  {
    id: 'host-discovery',
    name: 'Host Discovery',
    description: 'Network host discovery without port scanning',
    tags: ['discovery', 'ping-sweep'],
    parameters: {
      scan_types: ['-sn'],
      ping_scan_only: true,
      timing_template: 'T4',
      output_formats: ['xml', 'normal'],
      randomize_hosts: true,
      traceroute: false,
      dns_resolution: true,
    },
  },
  {
    id: 'intense-scan',
    name: 'Intense Scan',
    description: 'Aggressive scan with all detection methods',
    tags: ['intense', 'aggressive'],
    parameters: {
      port_preset: 'top1000',
      ports: 'top-ports:1000',
      scan_types: ['-sS', '-sU', '-sV', '-O'],
      timing_template: 'T4',
      nse_mode: 'default',
      nse_scripts: 'default,discovery,safe',
      output_formats: ['xml', 'normal', 'json'],
      version_intensity: '9',
      version_all: false,
      osscan_guess: true,
      traceroute: true,
      reason: true,
      min_rate: '500',
      max_rate: '2000',
    },
  },
  {
    id: 'firewall-bypass',
    name: 'Firewall Bypass',
    description: 'Advanced evasion techniques (Lab Mode Only)',
    tags: ['evasion', 'firewall', 'advanced'],
    requiresLabMode: true,
    parameters: {
      port_preset: 'top100',
      ports: 'top-ports:100',
      scan_types: ['-sS'],
      timing_template: 'T2',
      fragment_packets: true,
      mtu: '24',
      decoys: 'RND:15',
      randomize_hosts: true,
      data_length: '32',
      badsum: false,
      source_port: '53',
      output_formats: ['xml'],
      scan_delay: '2s',
      max_scan_delay: '15s',
    },
  },
  {
    id: 'comprehensive-enterprise',
    name: 'Comprehensive Enterprise',
    description: 'Enterprise-grade comprehensive assessment',
    tags: ['enterprise', 'comprehensive'],
    parameters: {
      port_preset: 'full',
      ports: '1-65535',
      scan_types: ['-sS', '-sU', '-sV', '-O'],
      timing_template: 'T3',
      nse_mode: 'safe',
      nse_scripts: 'safe,default,discovery,version',
      output_formats: ['xml', 'normal', 'json', 'grepable'],
      version_intensity: '7',
      osscan_guess: true,
      traceroute: true,
      reason: true,
      open_only: false,
      min_rate: '100',
      max_rate: '500',
      max_parallelism: '50',
      stats_interval: '60s',
      dns_resolution: true,
    },
  },
];

const toStringArray = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item)).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value.split(',').map((item) => item.trim()).filter(Boolean);
  }
  return [];
};

export const buildNmapPreviewCommand = (params: Record<string, unknown>): string => {
  const command: string[] = ['nmap'];

  // Scan types
  const scanTypes = toStringArray(params.scan_types).length > 0 ? toStringArray(params.scan_types) : ['-sS'];
  command.push(...scanTypes);

  // Timing template
  const timing = typeof params.timing_template === 'string' && params.timing_template ? params.timing_template : 'T3';
  command.push(`-${timing}`);

  // Stats reporting
  const stats = typeof params.stats_interval === 'string' && params.stats_interval ? params.stats_interval : '15s';
  command.push('--stats-every', stats);

  // Host discovery options
  if (params.skip_host_discovery) command.push('-Pn');
  if (params.ping_scan_only) command.push('-sn');
  if (params.arp_ping) command.push('-PR');
  if (params.disable_arp_ping) command.push('--disable-arp-ping');
  if (params.dns_resolution === false) command.push('-n');
  if (params.system_dns) command.push('--system-dns');
  if (params.dns_servers) command.push('--dns-servers', String(params.dns_servers));

  // Advanced scanning options
  if (params.traceroute) command.push('--traceroute');
  if (params.reason) command.push('--reason');
  if (params.open_only) command.push('--open');
  if (params.version_light) command.push('--version-light');
  if (params.version_all) command.push('--version-all');
  if (params.osscan_limit) command.push('--osscan-limit');
  if (params.osscan_guess) command.push('--osscan-guess');
  if (params.randomize_hosts) command.push('--randomize-hosts');
  if (params.ipv6) command.push('-6');

  // Version and OS detection
  if (params.version_intensity) command.push('--version-intensity', String(params.version_intensity));
  if (params.max_os_tries) command.push('--max-os-tries', String(params.max_os_tries));

  // Verbosity and debugging
  if (params.verbose) {
    const v = String(params.verbose);
    if (v === '1') command.push('-v');
    else if (v === '2') command.push('-vv');
    else if (v === '3') command.push('-vvv');
    else if (/^\d+$/.test(v)) command.push(`-v${v}`);
  }
  if (params.debug) {
    const d = String(params.debug);
    if (d === '1') command.push('-d');
    else if (d === '2') command.push('-dd');
    else if (d === '3') command.push('-ddd');
    else if (/^\d+$/.test(d)) command.push(`-d${d}`);
  }

  // Ports
  if (typeof params.ports === 'string' && params.ports) {
    if (params.ports.startsWith('top-ports:')) {
      const count = params.ports.split(':')[1] || '100';
      command.push('--top-ports', count);
    } else {
      command.push('-p', params.ports);
    }
  }

  // NSE scripts
  let nseScripts = String(params.nse_scripts || '').trim();
  if (!nseScripts && params.nse_mode && params.nse_mode !== 'none') {
    const mode = String(params.nse_mode);
    if (['default', 'safe', 'vuln', 'discovery', 'auth', 'intrusive', 'broadcast', 'brute', 'dos', 'exploit', 'external', 'fuzzer', 'malware'].includes(mode)) {
      nseScripts = mode;
    }
  }
  if (nseScripts) {
    command.push('--script', nseScripts);
  }
  if (params.script_args) command.push('--script-args', String(params.script_args));
  if (params.script_args_file) command.push('--script-args-file', String(params.script_args_file));
  if (params.script_trace) command.push('--script-trace');

  // Performance options
  if (params.min_rate) command.push('--min-rate', String(params.min_rate));
  if (params.max_rate) command.push('--max-rate', String(params.max_rate));
  if (params.max_parallelism) command.push('--max-parallelism', String(params.max_parallelism));
  if (params.min_parallelism) command.push('--min-parallelism', String(params.min_parallelism));
  if (params.max_rtt_timeout) command.push('--max-rtt-timeout', String(params.max_rtt_timeout));
  if (params.min_rtt_timeout) command.push('--min-rtt-timeout', String(params.min_rtt_timeout));
  if (params.initial_rtt_timeout) command.push('--initial-rtt-timeout', String(params.initial_rtt_timeout));
  if (params.max_retries) command.push('--max-retries', String(params.max_retries));
  if (params.host_timeout) command.push('--host-timeout', String(params.host_timeout));
  if (params.scan_delay) command.push('--scan-delay', String(params.scan_delay));
  if (params.max_scan_delay) command.push('--max-scan-delay', String(params.max_scan_delay));

  // Exclusions
  if (params.exclude_targets) command.push('--exclude', String(params.exclude_targets));
  if (params.exclude_file) command.push('--excludefile', String(params.exclude_file));
  if (params.exclude_ports) command.push('--exclude-ports', String(params.exclude_ports));

  // Evasion and stealth options (Lab Mode required)
  const labModeActive = params.lab_mode_enabled === true;
  const evasionFlags: string[] = [];
  
  // Packet fragmentation
  if (params.fragment_packets) evasionFlags.push('-f');
  if (params.badsum) evasionFlags.push('--badsum');
  
  if (params.interface) evasionFlags.push('-e', String(params.interface));
  if (params.source_port) evasionFlags.push('-g', String(params.source_port));
  if (params.decoys) evasionFlags.push('-D', String(params.decoys));
  if (params.spoof_ip) evasionFlags.push('-S', String(params.spoof_ip));
  if (params.spoof_mac) evasionFlags.push('--spoof-mac', String(params.spoof_mac));
  if (params.mtu) evasionFlags.push('--mtu', String(params.mtu));
  if (params.data_length) evasionFlags.push('--data-length', String(params.data_length));
  if (params.data_string) evasionFlags.push('--data-string', String(params.data_string));
  if (params.ip_options) evasionFlags.push('--ip-options', String(params.ip_options));
  if (params.ttl) evasionFlags.push('--ttl', String(params.ttl));
  if (params.tcp_flags) evasionFlags.push('--scanflags', String(params.tcp_flags));
  if (params.tcp_window_size) evasionFlags.push('--window-size', String(params.tcp_window_size));
  if (params.tcp_mss) evasionFlags.push('--mss', String(params.tcp_mss));
  if (params.packet_trace) evasionFlags.push('--packet-trace');
  if (params.send_eth) evasionFlags.push('--send-eth');
  if (params.adler32) evasionFlags.push('--adler32');

  if (evasionFlags.length > 0) {
    if (labModeActive) {
      command.push(...evasionFlags);
    } else {
      command.push(`[LAB-MODE-ONLY:${evasionFlags.join(' ')}]`);
    }
  }

  // Miscellaneous options
  if (params.send_ip) command.push('--send-ip');
  if (params.privileged) command.push('--privileged');
  if (params.unprivileged) command.push('--unprivileged');
  if (params.release_memory) command.push('--release-memory');
  if (params.data_dir) command.push('--datadir', String(params.data_dir));

  // Additional flags
  if (params.additional_flags) {
    const flags = String(params.additional_flags).trim();
    if (flags) command.push(flags);
  }

  // Output formats
  command.push('-oX', '/out/nmap.xml');
  const outputs = toStringArray(params.output_formats);
  if (outputs.includes('normal')) command.push('-oN', '/out/nmap.nmap');
  if (outputs.includes('grepable')) command.push('-oG', '/out/nmap.gnmap');
  if (outputs.includes('json')) command.push('[+JSON]');

  // Dry run indicator
  if (params.dry_run) {
    command.unshift('[DRY-RUN]');
  }

  // Target specification
  const targetMode = typeof params.target_mode === 'string' ? params.target_mode : 'single';
  if (targetMode === 'file' || targetMode === 'list' || (typeof params.target_list === 'string' && params.target_list.trim().length > 0)) {
    command.push('-iL', '[targets.txt]');
  } else {
    command.push(String(params.target || '<target>'));
  }

  return command.join(' ');
};

export const mergeWithNmapDefaults = (current: Record<string, unknown>): Record<string, unknown> => {
  return { ...DEFAULT_NMAP_PARAMETERS, ...current };
};

