import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { FileUpload, HashFileUpload, WordlistUpload, MalwareUpload, EvidenceUpload } from "@/components/ui/file-upload";
import { useCreateJob, useUpdateJob } from "@/hooks/useJobs";
import { useProjects, useEngagements } from "@/hooks/useProjects";
import { useToast } from "@/hooks/use-toast";
import { validationSchemas, validateUserInput, sanitizeInput } from "@/lib/validation";
import { getToolDisplayName } from "@/lib/toolMappings";
import { ToolFormFactory } from "./specialized/ToolFormFactory";
import { DynamicParameterForm } from "./DynamicParameterForm";
import { useTool } from "@/hooks/useTools";
import { LucideIcon, Play, AlertTriangle, Info, Target, Settings, Loader2 } from "lucide-react";
import { toolConfigs as externalToolConfigs, ToolConfig } from "@/lib/toolConfigs";

interface ToolExecutionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tool: {
    name: string;
    description: string;
    icon: LucideIcon;
    category: string;
    version: string;
    status: string;
  };
}

// ToolConfig type now shared from lib/toolConfigs

const toolConfigs: Record<string, ToolConfig> = Object.keys(externalToolConfigs).length > 0 ? externalToolConfigs : {
  // Offensive Tools
  "Nmap": {
    name: "Nmap",
    parameters: {
      target: "",
      scanType: "syn",
      ports: "1-1000",
      timing: "T3",
      outputFormat: "xml",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Quick Scan",
        description: "Fast port scan of common ports",
        parameters: {
          target: "",
          scanType: "syn",
          ports: "22,80,443,3389,8080",
          timing: "T4",
          outputFormat: "xml",
          additionalFlags: "-sV"
        }
      },
      {
        name: "Comprehensive Scan",
        description: "Full port scan with service detection",
        parameters: {
          target: "",
          scanType: "syn",
          ports: "1-65535",
          timing: "T3",
          outputFormat: "xml",
          additionalFlags: "-sV -sC -A"
        }
      },
      {
        name: "Stealth Scan",
        description: "Slow, stealthy scan to avoid detection",
        parameters: {
          target: "",
          scanType: "syn",
          ports: "1-1000",
          timing: "T1",
          outputFormat: "xml",
          additionalFlags: "-f -D RND:10"
        }
      }
    ]
  },
  "Nuclei": {
    name: "Nuclei",
    parameters: {
      target: "",
      templates: "all",
      severity: "all",
      rate: "150",
      timeout: "5",
      outputFormat: "json"
    },
    presets: [
      {
        name: "Safe Scan",
        description: "Safe templates only, no intrusive checks",
        parameters: {
          target: "",
          templates: "safe-defaults",
          severity: "low,medium",
          rate: "100",
          timeout: "10",
          outputFormat: "json"
        }
      },
      {
        name: "Comprehensive Scan",
        description: "All templates including intrusive checks",
        parameters: {
          target: "",
          templates: "all",
          severity: "all",
          rate: "150",
          timeout: "5",
          outputFormat: "json"
        }
      },
      {
        name: "Critical Only",
        description: "Only critical and high severity templates",
        parameters: {
          target: "",
          templates: "all",
          severity: "critical,high",
          rate: "200",
          timeout: "3",
          outputFormat: "json"
        }
      }
    ]
  },
  "Amass": {
    name: "Amass",
    parameters: {
      domain: "",
      mode: "passive",
      sources: "all",
      outputFormat: "json",
      timeout: "30"
    },
    presets: [
      {
        name: "Passive Recon",
        description: "Passive information gathering only",
        parameters: {
          domain: "",
          mode: "passive",
          sources: "all",
          outputFormat: "json",
          timeout: "30"
        }
      },
      {
        name: "Active Recon",
        description: "Active DNS enumeration and brute forcing",
        parameters: {
          domain: "",
          mode: "active",
          sources: "all",
          outputFormat: "json",
          timeout: "60"
        }
      }
    ]
  },
  "theHarvester": {
    name: "theHarvester",
    parameters: {
      domain: "",
      sources: "all",
      limit: "500",
      outputFormat: "json"
    },
    presets: [
      {
        name: "Email Discovery",
        description: "Find email addresses for the domain",
        parameters: {
          domain: "",
          sources: "google,bing,yahoo",
          limit: "500",
          outputFormat: "json"
        }
      },
      {
        name: "Subdomain Discovery",
        description: "Find subdomains and hosts",
        parameters: {
          domain: "",
          sources: "all",
          limit: "1000",
          outputFormat: "json"
        }
      }
    ]
  },
  "SQLMap": {
    name: "SQLMap",
    parameters: {
      url: "",
      method: "GET",
      data: "",
      level: "1",
      risk: "1",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Basic SQL Injection Test",
        description: "Basic SQL injection detection",
        parameters: {
          url: "",
          method: "GET",
          data: "",
          level: "1",
          risk: "1",
          additionalFlags: "--batch"
        }
      },
      {
        name: "Comprehensive SQL Test",
        description: "Comprehensive SQL injection testing",
        parameters: {
          url: "",
          method: "GET",
          data: "",
          level: "5",
          risk: "3",
          additionalFlags: "--batch --dump"
        }
      }
    ]
  },
  "Metasploit": {
    name: "Metasploit",
    parameters: {
      exploit: "",
      payload: "",
      target: "",
      lhost: "",
      lport: "4444",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Exploit Scan",
        description: "Scan for available exploits",
        parameters: {
          exploit: "",
          payload: "",
          target: "",
          lhost: "",
          lport: "4444",
          additionalFlags: "--check"
        }
      }
    ]
  },
  "Hydra": {
    name: "Hydra",
    parameters: {
      service: "",
      target: "",
      username: "",
      passwordList: "",
      additionalFlags: ""
    },
    presets: [
      {
        name: "SSH Brute Force",
        description: "Brute force SSH login",
        parameters: {
          service: "ssh",
          target: "",
          username: "root",
          passwordList: "/usr/share/wordlists/rockyou.txt",
          additionalFlags: "-t 4"
        }
      }
    ]
  },
  "Hashcat": {
    name: "Hashcat",
    parameters: {
      hashType: "0",
      hashFile: "",
      wordlist: "",
      additionalFlags: ""
    },
    presets: [
      {
        name: "MD5 Hash Cracking",
        description: "Crack MD5 hashes",
        parameters: {
          hashType: "0",
          hashFile: "",
          wordlist: "/usr/share/wordlists/rockyou.txt",
          additionalFlags: "-a 0"
        }
      }
    ]
  },
  "Bettercap": {
    name: "Bettercap",
    parameters: {
      interface: "wlan0",
      target: "",
      mode: "passive",
      additionalFlags: ""
    },
    presets: [
      {
        name: "WiFi Reconnaissance",
        description: "Passive WiFi reconnaissance",
        parameters: {
          interface: "wlan0",
          target: "",
          mode: "passive",
          additionalFlags: "--no-discovery"
        }
      }
    ]
  },
  
  // Defensive Tools
  "SIEM Dashboard": {
    name: "SIEM Dashboard",
    parameters: {
      timeRange: "24h",
      severity: "all",
      source: "all",
      additionalFilters: ""
    },
    presets: [
      {
        name: "Security Overview",
        description: "General security dashboard view",
        parameters: {
          timeRange: "24h",
          severity: "all",
          source: "all",
          additionalFilters: ""
        }
      },
      {
        name: "Critical Alerts",
        description: "View only critical security alerts",
        parameters: {
          timeRange: "7d",
          severity: "critical,high",
          source: "all",
          additionalFilters: "status:open"
        }
      }
    ]
  },
  "Threat Hunter": {
    name: "Threat Hunter",
    parameters: {
      query: "",
      timeRange: "7d",
      dataSource: "all",
      additionalFilters: ""
    },
    presets: [
      {
        name: "Malware Detection",
        description: "Search for malware indicators",
        parameters: {
          query: "process_name:* AND file_hash:*",
          timeRange: "7d",
          dataSource: "endpoint",
          additionalFilters: "threat_level:high"
        }
      },
      {
        name: "Lateral Movement",
        description: "Detect lateral movement patterns",
        parameters: {
          query: "event_type:network AND protocol:smb",
          timeRange: "24h",
          dataSource: "network",
          additionalFilters: "unusual_activity:true"
        }
      }
    ]
  },
  "Incident Response Platform": {
    name: "Incident Response Platform",
    parameters: {
      incidentType: "",
      severity: "medium",
      assignee: "",
      additionalTags: ""
    },
    presets: [
      {
        name: "Security Incident",
        description: "Create a new security incident",
        parameters: {
          incidentType: "security_breach",
          severity: "high",
          assignee: "",
          additionalTags: "urgent,investigation"
        }
      },
      {
        name: "Malware Analysis",
        description: "Create malware analysis case",
        parameters: {
          incidentType: "malware",
          severity: "medium",
          assignee: "",
          additionalTags: "analysis,quarantine"
        }
      }
    ]
  },
  "Network Monitor": {
    name: "Network Monitor",
    parameters: {
      interface: "eth0",
      captureFilter: "",
      analysisType: "traffic",
      timeRange: "1h"
    },
    presets: [
      {
        name: "Traffic Analysis",
        description: "Monitor network traffic patterns",
        parameters: {
          interface: "eth0",
          captureFilter: "tcp or udp",
          analysisType: "traffic",
          timeRange: "1h"
        }
      },
      {
        name: "Anomaly Detection",
        description: "Detect network anomalies",
        parameters: {
          interface: "eth0",
          captureFilter: "",
          analysisType: "anomaly",
          timeRange: "24h"
        }
      }
    ]
  },
  "Log Analyzer": {
    name: "Log Analyzer",
    parameters: {
      logSource: "all",
      timeRange: "24h",
      searchQuery: "",
      outputFormat: "json"
    },
    presets: [
      {
        name: "Security Events",
        description: "Analyze security-related log events",
        parameters: {
          logSource: "security",
          timeRange: "24h",
          searchQuery: "failed OR denied OR blocked",
          outputFormat: "json"
        }
      },
      {
        name: "Error Analysis",
        description: "Find and analyze system errors",
        parameters: {
          logSource: "system",
          timeRange: "7d",
          searchQuery: "error OR exception OR critical",
          outputFormat: "json"
        }
      }
    ]
  },
  "Digital Forensics Kit": {
    name: "Digital Forensics Kit",
    parameters: {
      evidenceType: "disk",
      target: "",
      analysisType: "basic",
      outputFormat: "json"
    },
    presets: [
      {
        name: "Disk Analysis",
        description: "Basic disk forensics analysis",
        parameters: {
          evidenceType: "disk",
          target: "",
          analysisType: "basic",
          outputFormat: "json"
        }
      },
      {
        name: "Memory Analysis",
        description: "Memory dump analysis",
        parameters: {
          evidenceType: "memory",
          target: "",
          analysisType: "advanced",
          outputFormat: "json"
        }
      }
    ]
  },
  "Endpoint Detection": {
    name: "Endpoint Detection",
    parameters: {
      endpoint: "",
      scanType: "full",
      timeRange: "24h",
      additionalFilters: ""
    },
    presets: [
      {
        name: "Full Scan",
        description: "Complete endpoint security scan",
        parameters: {
          endpoint: "",
          scanType: "full",
          timeRange: "24h",
          additionalFilters: "include_quarantine:true"
        }
      },
      {
        name: "Quick Scan",
        description: "Fast endpoint security check",
        parameters: {
          endpoint: "",
          scanType: "quick",
          timeRange: "1h",
          additionalFilters: "critical_only:true"
        }
      }
    ]
  },
  "Malware Sandbox": {
    name: "Malware Sandbox",
    parameters: {
      sampleFile: "",
      analysisTime: "300",
      environment: "windows10",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Basic Analysis",
        description: "Basic malware behavior analysis",
        parameters: {
          sampleFile: "",
          analysisTime: "300",
          environment: "windows10",
          additionalFlags: "--basic"
        }
      },
      {
        name: "Advanced Analysis",
        description: "Comprehensive malware analysis",
        parameters: {
          sampleFile: "",
          analysisTime: "600",
          environment: "windows10",
          additionalFlags: "--advanced --network"
        }
      }
    ]
  },
  
  // Additional Tools for Vulnerability Assessment
  "Nessus": {
    name: "Nessus",
    parameters: {
      target: "",
      policy: "basic",
      portRange: "1-65535",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Basic Scan",
        description: "Standard vulnerability scan",
        parameters: {
          target: "",
          policy: "basic",
          portRange: "1-65535",
          additionalFlags: "--safe"
        }
      },
      {
        name: "Comprehensive Scan",
        description: "Full vulnerability assessment",
        parameters: {
          target: "",
          policy: "comprehensive",
          portRange: "1-65535",
          additionalFlags: "--aggressive"
        }
      }
    ]
  },
  "OpenVAS": {
    name: "OpenVAS",
    parameters: {
      target: "",
      config: "Full and fast",
      portRange: "1-65535",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Quick Scan",
        description: "Fast vulnerability scan",
        parameters: {
          target: "",
          config: "Full and fast",
          portRange: "1-65535",
          additionalFlags: "--quick"
        }
      }
    ]
  },
  "Nikto": {
    name: "Nikto",
    parameters: {
      target: "",
      port: "80,443",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Web Scan",
        description: "Web server vulnerability scan",
        parameters: {
          target: "",
          port: "80,443",
          additionalFlags: "-h"
        }
      }
    ]
  },
  "OWASP ZAP": {
    name: "OWASP ZAP",
    parameters: {
      target: "",
      context: "default",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Web App Scan",
        description: "Web application security testing",
        parameters: {
          target: "",
          context: "default",
          additionalFlags: "--spider"
        }
      }
    ]
  },
  "Qualys VMDR": {
    name: "Qualys VMDR",
    parameters: {
      target: "",
      scanType: "external",
      additionalFlags: ""
    },
    presets: [
      {
        name: "External Scan",
        description: "External vulnerability assessment",
        parameters: {
          target: "",
          scanType: "external",
          additionalFlags: "--external"
        }
      }
    ]
  },
  
  // Additional Tools for Reconnaissance
  "Shodan": {
    name: "Shodan",
    parameters: {
      query: "",
      filters: "",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Device Search",
        description: "Search for internet-connected devices",
        parameters: {
          query: "",
          filters: "",
          additionalFlags: "--limit 100"
        }
      }
    ]
  },
  "Subfinder": {
    name: "Subfinder",
    parameters: {
      domain: "",
      sources: "all",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Subdomain Discovery",
        description: "Find subdomains for target domain",
        parameters: {
          domain: "",
          sources: "all",
          additionalFlags: "-silent"
        }
      }
    ]
  },
  "TheHarvester": {
    name: "TheHarvester",
    parameters: {
      domain: "",
      sources: "all",
      limit: "500",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Email Discovery",
        description: "Find email addresses for domain",
        parameters: {
          domain: "",
          sources: "all",
          limit: "500",
          additionalFlags: "-b google"
        }
      }
    ]
  },
  "Masscan": {
    name: "Masscan",
    parameters: {
      target: "",
      ports: "1-65535",
      rate: "1000",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Fast Port Scan",
        description: "High-speed port scanning",
        parameters: {
          target: "",
          ports: "1-65535",
          rate: "1000",
          additionalFlags: "--rate 1000"
        }
      }
    ]
  },
  "DNSRecon": {
    name: "DNSRecon",
    parameters: {
      domain: "",
      type: "all",
      additionalFlags: ""
    },
    presets: [
      {
        name: "DNS Enumeration",
        description: "DNS reconnaissance and enumeration",
        parameters: {
          domain: "",
          type: "all",
          additionalFlags: "-d"
        }
      }
    ]
  },
  "Recon-ng": {
    name: "Recon-ng",
    parameters: {
      module: "",
      target: "",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Web Reconnaissance",
        description: "Web-based reconnaissance",
        parameters: {
          module: "recon/domains-hosts/google_site_web",
          target: "",
          additionalFlags: ""
        }
      }
    ]
  },
  
  // Additional Tools for Exploitation
  "Metasploit Framework": {
    name: "Metasploit Framework",
    parameters: {
      exploit: "",
      payload: "",
      target: "",
      lhost: "",
      lport: "4444",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Exploit Scan",
        description: "Scan for available exploits",
        parameters: {
          exploit: "",
          payload: "",
          target: "",
          lhost: "",
          lport: "4444",
          additionalFlags: "--check"
        }
      }
    ]
  },
  "Cobalt Strike": {
    name: "Cobalt Strike",
    parameters: {
      listener: "",
      payload: "",
      target: "",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Beacon Setup",
        description: "Set up Cobalt Strike beacon",
        parameters: {
          listener: "http",
          payload: "windows/beacon_http/reverse_http",
          target: "",
          additionalFlags: ""
        }
      }
    ]
  },
  "Empire": {
    name: "Empire",
    parameters: {
      listener: "",
      stager: "",
      target: "",
      additionalFlags: ""
    },
    presets: [
      {
        name: "PowerShell Listener",
        description: "Set up PowerShell listener",
        parameters: {
          listener: "http",
          stager: "multi/launcher",
          target: "",
          additionalFlags: ""
        }
      }
    ]
  },
  "ExploitDB": {
    name: "ExploitDB",
    parameters: {
      search: "",
      platform: "all",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Exploit Search",
        description: "Search for exploits",
        parameters: {
          search: "",
          platform: "all",
          additionalFlags: "-s"
        }
      }
    ]
  },
  "Exploit Pack": {
    name: "Exploit Pack",
    parameters: {
      target: "",
      exploit: "",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Exploit Execution",
        description: "Execute exploit against target",
        parameters: {
          target: "",
          exploit: "",
          additionalFlags: ""
        }
      }
    ]
  },
  "BeEF": {
    name: "BeEF",
    parameters: {
      target: "",
      hook: "",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Browser Hook",
        description: "Hook browser for exploitation",
        parameters: {
          target: "",
          hook: "",
          additionalFlags: ""
        }
      }
    ]
  },
  "Social Engineer Toolkit": {
    name: "Social Engineer Toolkit",
    parameters: {
      attack: "",
      target: "",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Phishing Attack",
        description: "Social engineering phishing attack",
        parameters: {
          attack: "web",
          target: "",
          additionalFlags: ""
        }
      }
    ]
  },
  "Armitage": {
    name: "Armitage",
    parameters: {
      target: "",
      exploit: "",
      additionalFlags: ""
    },
    presets: [
      {
        name: "GUI Exploitation",
        description: "Graphical exploit management",
        parameters: {
          target: "",
          exploit: "",
          additionalFlags: ""
        }
      }
    ]
  },
  
  // Additional Tools for Post-Exploitation
  "Mimikatz": {
    name: "Mimikatz",
    parameters: {
      command: "",
      target: "",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Credential Dump",
        description: "Extract credentials from memory",
        parameters: {
          command: "sekurlsa::logonpasswords",
          target: "",
          additionalFlags: ""
        }
      }
    ]
  },
  "BloodHound": {
    name: "BloodHound",
    parameters: {
      domain: "",
      collection: "all",
      additionalFlags: ""
    },
    presets: [
      {
        name: "AD Collection",
        description: "Collect Active Directory data",
        parameters: {
          domain: "",
          collection: "all",
          additionalFlags: "-c all"
        }
      }
    ]
  },
  "LaZagne": {
    name: "LaZagne",
    parameters: {
      module: "all",
      target: "",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Credential Recovery",
        description: "Recover stored credentials",
        parameters: {
          module: "all",
          target: "",
          additionalFlags: "-a"
        }
      }
    ]
  },
  "Invoke-Kerberoast": {
    name: "Invoke-Kerberoast",
    parameters: {
      target: "",
      outputFormat: "hashcat",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Kerberoasting",
        description: "Kerberoasting attack",
        parameters: {
          target: "",
          outputFormat: "hashcat",
          additionalFlags: "-OutputFormat Hashcat"
        }
      }
    ]
  },
  "PowerSploit": {
    name: "PowerSploit",
    parameters: {
      module: "",
      target: "",
      additionalFlags: ""
    },
    presets: [
      {
        name: "PowerShell Module",
        description: "Execute PowerShell module",
        parameters: {
          module: "",
          target: "",
          additionalFlags: ""
        }
      }
    ]
  },
  "SharpHound": {
    name: "SharpHound",
    parameters: {
      collection: "all",
      domain: "",
      additionalFlags: ""
    },
    presets: [
      {
        name: "AD Data Collection",
        description: "Collect Active Directory data",
        parameters: {
          collection: "all",
          domain: "",
          additionalFlags: "-c all"
        }
      }
    ]
  },
  "Rubeus": {
    name: "Rubeus",
    parameters: {
      command: "",
      target: "",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Kerberos Abuse",
        description: "Kerberos attack toolkit",
        parameters: {
          command: "kerberoast",
          target: "",
          additionalFlags: ""
        }
      }
    ]
  },
  "WinPEAS": {
    name: "WinPEAS",
    parameters: {
      target: "",
      checks: "all",
      additionalFlags: ""
    },
    presets: [
      {
        name: "Privilege Escalation",
        description: "Windows privilege escalation check",
        parameters: {
          target: "",
          checks: "all",
          additionalFlags: "-a"
        }
      }
    ]
  }
};

export function ToolExecutionDialog({ open, onOpenChange, tool }: ToolExecutionDialogProps) {
  const navigate = useNavigate();
  const [selectedPreset, setSelectedPreset] = useState<string>("");
  const [parameters, setParameters] = useState<Record<string, unknown>>({});
  const [selectedProject, setSelectedProject] = useState<string>("default");
  const [jobName, setJobName] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [safetyConsent, setSafetyConsent] = useState(false);
  const [authorizationConfirmed, setAuthorizationConfirmed] = useState(false);
  const [runInBackground, setRunInBackground] = useState(false);
  
  const createJob = useCreateJob();
  const updateJob = useUpdateJob();
  const { data: projects } = useProjects();
  // Get all engagements, or engagements for selected project
  const { data: allEngagements } = useEngagements(); // All engagements
  const { data: projectEngagements } = useEngagements(selectedProject !== "default" ? selectedProject : undefined);
  const engagements = selectedProject !== "default" ? projectEngagements : allEngagements;
  const { toast } = useToast();
  
  // Load tool manifest from database
  const { data: toolData, isLoading: toolLoading } = useTool(tool.name);
  const toolManifest = toolData?.manifest;
  
  // Check if tool is destructive or requires lab mode
  const isLabOnly = tool.status === "lab-only" || toolManifest?.safety?.requires_lab_mode || false;
  const destructiveTools = ['sqlmap', 'metasploit', 'cobaltstrike', 'empire'];
  const isDestructive = destructiveTools.includes(tool.name.toLowerCase()) || toolManifest?.safety?.destructive || false;
  const requiresLabMode = isLabOnly || isDestructive;
  
  // Initialize parameters from manifest defaults
  useEffect(() => {
    if (toolManifest?.parameters && Object.keys(parameters).length === 0) {
      const initialParams: Record<string, unknown> = {};
      toolManifest.parameters.forEach(param => {
        if (param.default !== undefined) {
          initialParams[param.name] = param.default;
        } else if (param.required && param.type === 'string') {
          initialParams[param.name] = '';
        }
      });
      setParameters(initialParams);
    }
  }, [toolManifest, parameters]);
  
  const config = toolConfigs[tool.name] || {
    name: tool.name,
    parameters: { target: "" },
    presets: []
  };

  const handlePresetChange = (presetName: string) => {
    setSelectedPreset(presetName);
    const preset = config.presets.find(p => p.name === presetName);
    if (preset) {
      setParameters(preset.parameters);
    }
  };

  const handleParameterChange = (key: string, value: unknown) => {
    try {
      let sanitizedValue = value;
      
      // Apply appropriate validation and sanitization based on parameter type
      if (typeof value === 'string') {
        if (key === 'target' || key === 'domain') {
          // For target fields, allow partial input (IPs, domains, CIDR ranges)
          // Only do basic sanitization, not strict validation during typing
          // Full validation will happen on form submission
          sanitizedValue = sanitizeInput(value);
        } else if (key === 'url') {
          // URLs also need to allow partial input during typing
          sanitizedValue = sanitizeInput(value);
        } else if (key === 'ports') {
          sanitizedValue = validateUserInput(value, 'port');
        } else {
          sanitizedValue = sanitizeInput(value);
        }
      }
      
      setParameters(prev => ({ ...prev, [key]: sanitizedValue }));
    } catch (error) {
      // Only show errors for non-target fields or if it's a critical validation issue
      if (key !== 'target' && key !== 'domain' && key !== 'url') {
        toast({
          title: "Validation Error",
          description: error instanceof Error ? error.message : "Invalid input format",
          variant: "destructive"
        });
      }
    }
  };

  const handleFilesSelected = (files: File[]) => {
    setUploadedFiles(files);
    // Update parameters with file paths for tools that need them
    if (files.length > 0) {
      setParameters(prev => ({ 
        ...prev, 
        filePaths: files.map(f => f.name),
        files: files 
      }));
    }
  };

  const getFileUploadComponent = () => {
    const toolName = tool.name.toLowerCase();
    
    if (toolName.includes('hashcat') || toolName.includes('hash')) {
      return <HashFileUpload onFilesSelected={handleFilesSelected} maxFiles={5} />;
    }
    
    if (toolName.includes('hydra') || toolName.includes('brute') || toolName.includes('wordlist')) {
      return <WordlistUpload onFilesSelected={handleFilesSelected} maxFiles={3} />;
    }
    
    if (toolName.includes('malware') || toolName.includes('sandbox')) {
      return <MalwareUpload onFilesSelected={handleFilesSelected} maxFiles={1} maxSize={50 * 1024 * 1024} />;
    }
    
    if (toolName.includes('forensics') || toolName.includes('evidence')) {
      return <EvidenceUpload onFilesSelected={handleFilesSelected} maxFiles={3} maxSize={100 * 1024 * 1024} />;
    }
    
    // Default file upload for other tools
    return <FileUpload onFilesSelected={handleFilesSelected} maxFiles={5} />;
  };
  function isTargetAllowed(target: string, cidrs: string[]): boolean {
    // Basic CIDR check (single IPv4 or exact match) to avoid heavy deps in client
    // Accept if any CIDR is '*' as wildcard
    if (cidrs.includes('*')) return true;
    // Exact match allowance
    if (cidrs.includes(target)) return true;
    // Simple CIDR handling: x.y.z.w/n
    const toInt = (ip: string) => ip.split('.').reduce((a, o) => (a << 8) + (parseInt(o, 10) || 0), 0) >>> 0;
    const ipInt = toInt(target);
    return cidrs.some(c => {
      const [net, bitsStr] = c.split('/');
      if (!net || !bitsStr) return false;
      const bits = parseInt(bitsStr, 10);
      if (isNaN(bits) || bits < 0 || bits > 32) return false;
      const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
      const netInt = toInt(net);
      return (ipInt & mask) === (netInt & mask);
    });
  }


  const needsFileUpload = () => {
    const toolName = tool.name.toLowerCase();
    return toolName.includes('hashcat') || 
           toolName.includes('hydra') || 
           toolName.includes('malware') || 
           toolName.includes('forensics') ||
           toolName.includes('evidence') ||
           toolName.includes('wordlist') ||
           toolName.includes('hash');
  };

  const handleSubmit = async () => {
    // Safety checks for destructive/lab mode tools
    if (requiresLabMode && !safetyConsent) {
      toast({
        title: "Safety Consent Required",
        description: "You must acknowledge the safety warnings before running this tool.",
        variant: "destructive"
      });
      return;
    }
    
    if (isDestructive && !authorizationConfirmed) {
      toast({
        title: "Authorization Required",
        description: "You must confirm that you have valid authorization to run this destructive tool.",
        variant: "destructive"
      });
      return;
    }
    
    // Validate required parameters from manifest first
    if (toolManifest?.parameters) {
      const missingRequired = toolManifest.parameters
        .filter(p => p.required && (!parameters[p.name] || String(parameters[p.name]).trim() === ''))
        .map(p => p.description || p.name);
      
      if (missingRequired.length > 0) {
        toast({
          title: "Missing Required Parameters",
          description: `Please fill in: ${missingRequired.join(', ')}`,
          variant: "destructive"
        });
        return;
      }
    }
    
    // Also try legacy validation if no manifest (for backward compatibility)
    try {
      const toolName = tool.name.toLowerCase();
      let validationSchema;
      
      if (!toolManifest) {
        if (toolName.includes('nmap')) {
          validationSchema = validationSchemas.nmap;
        } else if (toolName.includes('nuclei')) {
          validationSchema = validationSchemas.nuclei;
        } else if (toolName.includes('amass')) {
          validationSchema = validationSchemas.amass;
        } else if (toolName.includes('sqlmap')) {
          validationSchema = validationSchemas.sqlmap;
        } else if (toolName.includes('hydra')) {
          validationSchema = validationSchemas.hydra;
        }
        
        if (validationSchema) {
          try {
            validationSchema.parse(parameters);
          } catch (validationError) {
            console.warn("Parameter validation warning:", validationError);
            if (validationError instanceof Error && validationError.message.includes('required')) {
              throw validationError;
            }
          }
        }
      }

      // Additional authorization + allowlist checks for Metasploit
      if (toolName.includes('metasploit')) {
        if (!parameters.authorized) {
          throw new Error('You must confirm authorization to run this action.');
        }
        const allowlist = (import.meta.env.VITE_ALLOWED_TARGET_CIDRS as string | undefined)?.split(',').map(s => s.trim()).filter(Boolean) || [];
        if (allowlist.length > 0) {
          const target = String(parameters.target || '');
          if (!isTargetAllowed(target, allowlist)) {
            throw new Error('Target is not in the allowed CIDR list.');
          }
        }
      }
    } catch (error) {
      toast({
        title: "Validation Error",
        description: error instanceof Error ? error.message : "Invalid parameters",
        variant: "destructive"
      });
      return;
    }

    // Validate that we have a valid engagement
    // Jobs require an engagement_id, not a project_id
    let engagementId: string | null = null;
    
    // Try to find an engagement
    if (engagements && engagements.length > 0) {
      // Use the first active engagement, or first engagement if none are active
      const activeEngagement = engagements.find(e => e.status === 'active') || engagements[0];
      engagementId = activeEngagement.id;
    }
    
    if (!engagementId) {
      toast({
        title: "No Engagement Available",
        description: "Please create a project and engagement first. Go to the Projects page to create one, then ensure the engagement is set to 'active' status.",
        variant: "destructive",
        duration: 5000
      });
      return;
    }

    // Compute target from manifest parameters or fallback to legacy names
    let computedTarget = '';
    if (toolManifest?.parameters) {
      // Find the target parameter from manifest
      const targetParam = toolManifest.parameters.find(p => 
        p.name.toLowerCase().includes('target') || 
        p.name.toLowerCase().includes('domain') || 
        p.name.toLowerCase().includes('url') ||
        p.name.toLowerCase().includes('endpoint')
      );
      if (targetParam) {
        computedTarget = String(parameters[targetParam.name] || '').trim();
      }
    }
    // Fallback to legacy parameter names
    if (!computedTarget) {
      computedTarget = String((parameters as any).target || (parameters as any).domain || (parameters as any).url || (parameters as any).endpoint || '').trim();
    }
    
    if (!computedTarget) {
      toast({
        title: 'Target required',
        description: 'Please provide a valid target for the scan.',
        variant: 'destructive'
      });
      return;
    }

    // Ensure job has a name
    const finalJobName = jobName && jobName.trim().length > 0
      ? jobName.trim()
      : `${tool.name} Scan - ${new Date().toLocaleString()}`;

    setIsSubmitting(true);
    try {
      // Map parameters to match backend expectations (snake_case for backend, camelCase for frontend)
      const mappedParameters: Record<string, unknown> = {};
      if (toolManifest?.parameters) {
        // Use manifest parameter names directly (backend expects these)
        toolManifest.parameters.forEach(param => {
          if (parameters[param.name] !== undefined) {
            mappedParameters[param.name] = parameters[param.name];
          }
        });
        // Also include any additional parameters not in manifest
        Object.keys(parameters).forEach(key => {
          if (!toolManifest.parameters.find(p => p.name === key)) {
            mappedParameters[key] = parameters[key];
          }
        });
      } else {
        // Legacy: map camelCase to snake_case for known tools
        const toolName = tool.name.toLowerCase();
        Object.keys(parameters).forEach(key => {
          let mappedKey = key;
          if (toolName.includes('nmap')) {
            if (key === 'scanType') mappedKey = 'scan_type';
            if (key === 'outputFormat') mappedKey = 'output_format';
            if (key === 'additionalFlags') mappedKey = 'flags';
          }
          mappedParameters[mappedKey] = parameters[key];
        });
      }
      
      const jobData = {
        engagement_id: engagementId,
        name: finalJobName,
        tool: tool.name, // Keep as 'tool' to match Job interface - hook will handle mapping
        category: tool.category || 'recon', // Default category if not set
        target: computedTarget,
        parameters: mappedParameters, // Use mapped parameters
        status: 'queued' as const,
        progress: 0,
        started_at: null,
        completed_at: null,
        logs: null // Keep as null to match Job interface
        // Note: artifacts are stored in separate artifacts table, not in jobs table
      };

      console.log("Creating job with data:", jobData);
      console.log("Engagement ID:", engagementId);
      console.log("Target:", computedTarget);
      console.log("Parameters:", parameters);
      
      const created = await createJob.mutateAsync({ jobData, options: { background: runInBackground, notifyRunner: true } });
      console.log("Job created successfully:", created);
      
      if (created?.id) {
        if (!runInBackground) {
          // Reflect live run immediately in UI
          await updateJob.mutateAsync({ id: created.id, updates: { status: 'running', started_at: new Date().toISOString() as any } as any });
        }

        toast({
          title: "Job Created Successfully!",
          description: `Job "${finalJobName}" has been queued for execution. Opening job monitor...`,
        });

        // Close dialog first
        onOpenChange(false);
        
        // Reset form
        setSelectedPreset("");
        setParameters({});
        setJobName("");
        setSelectedProject("default");
        
        // Navigate to job monitor with the new job ID
        setTimeout(() => {
          navigate(`/jobs?job=${created.id}`);
        }, 300); // Small delay to ensure dialog closes smoothly
      } else {
        toast({
          title: "Job Created",
          description: `Job "${finalJobName}" has been queued. Check the Jobs page to monitor progress.`,
        });
        onOpenChange(false);
      }
    } catch (error) {
      console.error("Job creation error:", error);
      
      // Extract meaningful error message
      let errorMessage = "Failed to create job. Please try again.";
      if (error instanceof Error) {
        errorMessage = error.message;
        
        // Provide more helpful error messages
        if (error.message.includes("Engagement not found") || error.message.includes("engagement") || error.message.includes("foreign key")) {
          errorMessage = "The selected project/engagement was not found. Please select a valid project with an active engagement. Go to the Projects page to create one.";
        } else if (error.message.includes("Tool not found")) {
          errorMessage = "The selected tool is not available. Please try a different tool.";
        } else if (error.message.includes("Lab mode required")) {
          errorMessage = "This tool requires Lab Mode to be enabled for the engagement. Please enable Lab Mode in the engagement settings.";
        } else if (error.message.includes("Authorization required")) {
          errorMessage = "This tool requires a valid authorization artifact. Please ensure authorization is set up for this engagement.";
        } else if (error.message.includes("unique") || error.message.includes("already exists")) {
          errorMessage = "A job with this name already exists. Please use a different job name.";
        } else if (error.message.includes("not authenticated") || error.message.includes("authentication")) {
          errorMessage = "You are not authenticated. Please log in and try again.";
        }
      }
      
      toast({
        title: "Error Creating Job",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Allow running if tool status is ready, running, or active (more lenient)
  // Only block if explicitly disabled or unavailable
  const canRun = tool.status === "ready" || tool.status === "running" || tool.status === "active" || !tool.status || tool.status === "";
  
  // Debug logging to help identify why button might be disabled
  useEffect(() => {
    if (open) {
      console.log("Tool Execution Dialog Debug:", {
        toolStatus: tool.status,
        canRun,
        isSubmitting,
        requiresLabMode,
        safetyConsent,
        isDestructive,
        authorizationConfirmed,
        engagementsCount: engagements?.length || 0,
        hasEngagements: !!engagements && engagements.length > 0,
        buttonDisabled: !canRun || isSubmitting || (requiresLabMode && !safetyConsent) || (isDestructive && !authorizationConfirmed) || !engagements || engagements.length === 0
      });
    }
  }, [open, tool.status, canRun, isSubmitting, requiresLabMode, safetyConsent, isDestructive, authorizationConfirmed, engagements]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <tool.icon className="h-6 w-6" />
            Run {getToolDisplayName(tool.name)}
          </DialogTitle>
          <DialogDescription>
            Configure and run {getToolDisplayName(tool.name)} v{tool.version}
          </DialogDescription>
        </DialogHeader>

        {/* Safety Warnings */}
        {requiresLabMode && (
          <Alert variant="destructive" className="border-red-500/50 bg-red-950/20">
            <AlertTriangle className="h-4 w-4 text-red-400" />
            <AlertDescription className="text-red-200">
              <strong className="font-semibold">⚠️ LAB MODE REQUIRED</strong>
              <p className="mt-1">
                This tool requires Lab Mode to be enabled on the engagement. Only use in authorized testing environments.
                {isDestructive && (
                  <>
                    <br />
                    <strong className="font-semibold text-red-300">DESTRUCTIVE TOOL:</strong> This tool can modify or damage target systems.
                    A valid authorization artifact is required before execution.
                  </>
                )}
              </p>
            </AlertDescription>
          </Alert>
        )}
        
        {isDestructive && (
          <Alert variant="destructive" className="border-orange-500/50 bg-orange-950/20">
            <AlertTriangle className="h-4 w-4 text-orange-400" />
            <AlertDescription className="text-orange-200">
              <strong className="font-semibold">🔴 DESTRUCTIVE TOOL WARNING</strong>
              <ul className="mt-2 ml-4 list-disc space-y-1 text-sm">
                <li>This tool can cause permanent changes or damage to target systems</li>
                <li>Valid authorization artifact must exist for this engagement</li>
                <li>Target must be within authorized scope</li>
                <li>All actions are logged and audited</li>
                <li>Only use with explicit written authorization</li>
              </ul>
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Configuration Panel */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Job Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="project">Project (Optional)</Label>
                  <Select value={selectedProject} onValueChange={setSelectedProject}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a project (or leave blank for default)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Any Available Engagement</SelectItem>
                      {projects?.map((project) => (
                        <SelectItem key={project.id} value={project.id}>
                          {project.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {engagements && engagements.length > 0 ? (
                    <div className="text-xs text-muted-foreground space-y-1">
                      <p>Using engagement: <span className="font-medium text-foreground">{engagements.find(e => e.status === 'active')?.name || engagements[0]?.name}</span></p>
                      {engagements.find(e => e.status === 'active') ? (
                        <Badge variant="outline" className="text-xs text-success border-success/30">Active</Badge>
                      ) : (
                        <p className="text-warning">No active engagement found, using first available</p>
                      )}
                    </div>
                  ) : (
                    <Alert variant="destructive" className="py-2">
                      <AlertTriangle className="h-3 w-3" />
                      <AlertDescription className="text-xs">
                        No engagements found. Please create a project and engagement first in the Projects page.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="jobName">Job Name</Label>
                  <Input
                    id="jobName"
                    placeholder={`${getToolDisplayName(tool.name)} scan`}
                    value={jobName}
                    onChange={(e) => setJobName(e.target.value)}
                  />
                </div>

                {config.presets.length > 0 && (
                  <div className="space-y-2">
                    <Label>Preset Configuration</Label>
                    <Select value={selectedPreset} onValueChange={handlePresetChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a preset" />
                      </SelectTrigger>
                      <SelectContent>
                        {config.presets.map((preset) => (
                          <SelectItem key={preset.name} value={preset.name}>
                            {preset.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {selectedPreset && (
                      <div className="flex items-center gap-2">
                      <p className="text-sm text-muted-foreground">
                        {config.presets.find(p => p.name === selectedPreset)?.description}
                      </p>
                        {(() => {
                          const name = selectedPreset.toLowerCase();
                          const isSafe = name.includes('safe') || name.includes('passive') || name.includes('quick');
                          const isIntrusive = name.includes('intrusive') || name.includes('comprehensive') || name.includes('active');
                          if (isSafe) return <Badge variant="outline" className="text-xs text-success border-success/30">Safe</Badge>;
                          if (isIntrusive) return <Badge variant="outline" className="text-xs text-warning border-warning/30">Intrusive</Badge>;
                          return null;
                        })()}
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Safe presets avoid disruptive checks. Intrusive presets may impact targets and should only be used with explicit permission.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Specialized Tool Form */}
            {/* Use dynamic form from manifest if available, otherwise fallback to specialized/generic forms */}
            {toolLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                <span className="ml-2 text-sm text-muted-foreground">Loading tool configuration...</span>
              </div>
            ) : toolManifest?.parameters && toolManifest.parameters.length > 0 ? (
              <DynamicParameterForm
                parameters={toolManifest.parameters}
                values={parameters}
                onParameterChange={handleParameterChange}
              />
            ) : (
              <ToolFormFactory
                toolName={tool.name}
                parameters={parameters}
                onParameterChange={handleParameterChange}
              />
            )}

            {needsFileUpload() && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    File Upload
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {getFileUploadComponent()}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Preview Panel */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="h-5 w-5" />
                  Command Preview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                  <div className="text-muted-foreground mb-2">Generated command:</div>
                  <div className="text-foreground">
                    {tool.name.toLowerCase()} {Object.entries(parameters)
                      .filter(([_, value]) => value)
                      .map(([key, value]) => {
                        if (key === "target" || key === "domain") return value;
                        if (key === "additionalFlags") return value;
                        return `--${key} ${value}`;
                      })
                      .join(" ")}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Tool Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Version</span>
                  <Badge variant="outline">v{tool.version}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Category</span>
                  <Badge variant="secondary">{tool.category}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Badge 
                    variant={tool.status === "ready" ? "default" : "destructive"}
                    className={tool.status === "ready" ? "bg-success/10 text-success" : ""}
                  >
                    {tool.status}
                  </Badge>
                </div>
                <div className="pt-2">
                  <p className="text-sm text-muted-foreground">{tool.description}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Safety Consent Checkboxes */}
        {requiresLabMode && (
          <Card className="border-yellow-500/50 bg-yellow-950/20">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <Checkbox
                    id="safety-consent"
                    checked={safetyConsent}
                    onCheckedChange={(checked) => setSafetyConsent(checked === true)}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <Label htmlFor="safety-consent" className="text-sm font-medium cursor-pointer">
                      I acknowledge the safety warnings and understand this tool requires Lab Mode
                    </Label>
                    <p className="text-xs text-muted-foreground mt-1">
                      I confirm the engagement has Lab Mode enabled and I am authorized to use this tool in the testing environment.
                    </p>
                  </div>
                </div>
                
                {isDestructive && (
                  <div className="flex items-start space-x-3">
                    <Checkbox
                      id="authorization-consent"
                      checked={authorizationConfirmed}
                      onCheckedChange={(checked) => setAuthorizationConfirmed(checked === true)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <Label htmlFor="authorization-consent" className="text-sm font-medium cursor-pointer">
                        I confirm valid authorization artifact exists for this engagement
                      </Label>
                      <p className="text-xs text-muted-foreground mt-1">
                        A signed authorization artifact must exist for this engagement with the target in scope and valid time window.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex items-center justify-between gap-3 pt-4 border-t bg-card/50 backdrop-blur-sm rounded-b-lg">
          <div className="flex items-center gap-2">
            <Checkbox id="run-in-background" checked={runInBackground} onCheckedChange={(c) => setRunInBackground(c === true)} />
            <Label htmlFor="run-in-background" className="text-sm">Run in background</Label>
          </div>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit}
            disabled={!canRun || isSubmitting || (requiresLabMode && !safetyConsent) || (isDestructive && !authorizationConfirmed) || !engagements || engagements.length === 0}
            className="gap-2"
            title={
              !canRun ? "Tool is not ready" :
              isSubmitting ? "Submitting..." :
              (requiresLabMode && !safetyConsent) ? "Safety consent required" :
              (isDestructive && !authorizationConfirmed) ? "Authorization required" :
              (!engagements || engagements.length === 0) ? "No engagements available. Create a project and engagement first." :
              "Run tool"
            }
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Creating Job...
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                {runInBackground ? 'Run in Background' : 'Run Live'}
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
