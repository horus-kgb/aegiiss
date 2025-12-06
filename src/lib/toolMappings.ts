// Tool name mappings for operational security
// Only recognizable tools are disguised with Greek letter code names
// This file should only be modified by authorized personnel

import { 
  Target, Search, Globe, Database, Key, Wifi, Terminal, Bug, Lock, Activity, Shield,
  LucideIcon
} from "lucide-react";

export interface ToolMapping {
  displayName: string;
  internalName: string;
  description: string;
  category: string;
}

// Greek letter code name mappings for recognizable tools
export const toolMappings: Record<string, ToolMapping> = {
  // Offensive Tools - Reconnaissance
  "Nmap": {
    displayName: "Alpha Scanner",
    internalName: "Nmap",
    description: "Network discovery and security auditing tool for port scanning and host enumeration",
    category: "recon"
  },
  
  // Offensive Tools - Vulnerability Assessment
  "Nuclei": {
    displayName: "Beta Engine",
    internalName: "Nuclei", 
    description: "Fast vulnerability scanner with community-powered templates for web applications",
    category: "vuln"
  },
  
  "SQLMap": {
    displayName: "Gamma Analyzer",
    internalName: "SQLMap",
    description: "Automatic SQL injection detection and exploitation tool",
    category: "vuln"
  },
  
  // Offensive Tools - Exploitation
  "Metasploit": {
    displayName: "Delta Framework",
    internalName: "Metasploit",
    description: "Comprehensive penetration testing framework for exploit development and execution",
    category: "exploit"
  },
  
  "Hydra": {
    displayName: "Epsilon Engine",
    internalName: "Hydra",
    description: "Fast network logon cracker supporting multiple protocols and services",
    category: "exploit"
  },
  
  "Hashcat": {
    displayName: "Zeta Processor",
    internalName: "Hashcat",
    description: "Advanced password recovery tool supporting multiple hash types and attack modes",
    category: "exploit"
  },
  
  // Defensive Tools - Vulnerability Assessment
  "Nessus": {
    displayName: "Eta Scanner",
    internalName: "Nessus",
    description: "Comprehensive vulnerability scanner with extensive plugin database",
    category: "scanner"
  },
  
  "Burp Suite": {
    displayName: "Theta Platform",
    internalName: "Burp Suite",
    description: "Web application security testing platform with advanced scanning capabilities",
    category: "web"
  },

  // Forensics tools
  "checkm8-aio": {
    displayName: "Sigma Extractor",
    internalName: "checkm8-aio",
    description: "Low-level iOS device acquisition using checkm8-based workflows",
    category: "forensics"
  },
  "pymobiledevice3": {
    displayName: "Tau Inspector",
    internalName: "pymobiledevice3",
    description: "iOS device inspection and lockdown information collection",
    category: "forensics"
  },
  "WhatsAppGDExtractor": {
    displayName: "Upsilon Messenger Parser",
    internalName: "WhatsAppGDExtractor",
    description: "WhatsApp backup extraction and artifact parsing",
    category: "forensics"
  },
  "chainbreaker": {
    displayName: "Phi Keychain Analyzer",
    internalName: "chainbreaker",
    description: "macOS keychain analysis and credential extraction",
    category: "forensics"
  },
  "macOSTimeline": {
    displayName: "Chi Timeline Builder",
    internalName: "macOSTimeline",
    description: "macOS activity timeline reconstruction from KnowledgeC and related artifacts",
    category: "forensics"
  }
};

// Helper function to get display name for a tool
export const getToolDisplayName = (internalName: string): string => {
  return toolMappings[internalName]?.displayName || internalName;
};

// Helper function to get full tool mapping
export const getToolMapping = (internalName: string): ToolMapping | null => {
  return toolMappings[internalName] || null;
};

// Icon mapping for tools
export const getToolIcon = (toolName: string): LucideIcon => {
  const name = toolName.toLowerCase();
  if (name.includes('nmap') || name.includes('masscan')) return Target;
  if (name.includes('nuclei') || name.includes('nikto')) return Bug;
  if (name.includes('sqlmap')) return Database;
  if (name.includes('amass') || name.includes('subfinder') || name.includes('harvester') || name.includes('theharvester')) return Globe;
  if (name.includes('metasploit')) return Terminal;
  if (name.includes('hydra')) return Key;
  if (name.includes('hashcat')) return Lock;
  if (name.includes('bettercap')) return Wifi;
  if (name.includes('shodan') || name.includes('recon')) return Search;
  if (name.includes('suricata') || name.includes('zeek')) return Activity;
  if (name.includes('trivy')) return Shield;
  return Target; // Default icon
};

// Helper function to get internal name from display name
export const getInternalName = (displayName: string): string => {
  const mapping = Object.values(toolMappings).find(m => m.displayName === displayName);
  return mapping?.internalName || displayName;
};

// Helper function to check if a tool has a code name
export const hasCodeName = (internalName: string): boolean => {
  return internalName in toolMappings;
};

// Get all tools with their mappings (for display purposes)
export const getAllToolMappings = (): ToolMapping[] => {
  return Object.values(toolMappings);
};

// Get tools by category with mappings
export const getToolsByCategory = (category: string): ToolMapping[] => {
  return Object.values(toolMappings).filter(tool => tool.category === category);
};
