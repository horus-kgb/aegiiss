/**
 * TypeScript type definitions for AEGIS Tool Runner
 * Defines interfaces for tool manifests, jobs, and execution results
 */

// Tool manifest structure (parsed from YAML)
export interface ToolManifest {
  name: string;
  image: string;
  command: string[];
  parameters: ToolParameter[];
  output: ToolOutput[];
  safety: ToolSafety;
}

export interface ToolParameter {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'array';
  required?: boolean;
  default?: string | number | boolean;
  allowed?: string[];
  description?: string;
}

export interface ToolOutput {
  path: string;
  type: 'xml' | 'json' | 'txt' | 'csv';
  parser?: string; // Parser name (e.g., 'nmap', 'nuclei')
}

export interface ToolSafety {
  destructive: boolean;
  requires_lab_mode: boolean;
  resource_limits?: {
    cpus?: string;
    memory?: string;
    timeout_seconds?: number;
  };
}

// Job execution context
export interface JobContext {
  jobId: string;
  toolName: string;
  toolManifest: ToolManifest;
  engagementId: string;
  target: string;
  parameters: Record<string, unknown>;
  userId: string;
  labMode: boolean;
}

// Job execution result
export interface JobResult {
  success: boolean;
  exitCode: number;
  logs: string[];
  artifacts: Artifact[];
  findings: Finding[];
  error?: string;
}

export interface Artifact {
  name: string;
  path: string;
  size: number;
  mimeType: string;
  hashSha256: string;
}

export interface Finding {
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: string;
  cwe?: string;
  mitre_attack?: string;
  owasp?: string;
  nist_csf?: string;
  recommended_fix?: string;
  evidence?: Record<string, unknown>;
}

// Docker container configuration
export interface ContainerConfig {
  image: string;
  command: string[];
  env: Record<string, string>;
  mounts: ContainerMount[];
  resources: {
    cpus?: string;
    memory?: string;
    timeout?: number;
  };
}

export interface ContainerMount {
  type: 'volume';
  source: string;
  target: string;
}

