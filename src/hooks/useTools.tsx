import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import yaml from 'js-yaml';

export interface ToolParameter {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'array';
  required?: boolean;
  default?: string | number | boolean;
  allowed?: string[];
  description?: string;
}

export interface ToolManifest {
  name: string;
  image: string;
  command: string[];
  parameters: ToolParameter[];
  output?: Array<{
    path: string;
    type: string;
    parser?: string;
  }>;
  safety: {
    destructive: boolean;
    requires_lab_mode: boolean;
    resource_limits?: {
      cpus?: string;
      memory?: string;
      timeout_seconds?: number;
    };
  };
}

export interface Tool {
  id: string;
  name: string;
  manifest_yaml: string;
  manifest?: ToolManifest;
  category?: string;
  status?: string;
}

export const useTools = () => {
  return useQuery({
    queryKey: ['tools'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tools')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;

      // Parse manifests for each tool
      const tools: Tool[] = (data || []).map((tool: any) => {
        let manifest: ToolManifest | undefined;
        try {
          manifest = yaml.load(tool.manifest_yaml) as ToolManifest;
        } catch (e) {
          console.error(`Failed to parse manifest for tool ${tool.name}:`, e);
        }

        // Determine category based on tool name
        const toolName = tool.name.toLowerCase();
        let category = 'recon';
        if (toolName.includes('nmap') || toolName.includes('masscan')) {
          category = 'network';
        } else if (toolName.includes('nuclei') || toolName.includes('nikto') || toolName.includes('zap') || toolName.includes('trivy')) {
          category = 'vuln';
        } else if (toolName.includes('sqlmap') || toolName.includes('metasploit') || toolName.includes('hydra')) {
          category = 'exploit';
        } else if (toolName.includes('amass') || toolName.includes('subfinder') || toolName.includes('shodan') || toolName.includes('theharvester') || toolName.includes('harvester')) {
          category = 'osint';
        } else if (
          toolName.includes('suricata') ||
          toolName.includes('zeek') ||
          toolName.includes('osquery')
        ) {
          category = 'monitoring';
        } else if (
          toolName.includes('checkm8') ||
          toolName.includes('pymobiledevice3') ||
          toolName.includes('whatsappgdextractor') ||
          toolName.includes('whatsapp') ||
          toolName.includes('chainbreaker') ||
          toolName.includes('macostimeline') ||
          toolName.includes('forensic')
        ) {
          category = 'forensics';
        }

        return {
          id: tool.id,
          name: tool.name,
          manifest_yaml: tool.manifest_yaml,
          manifest,
          category,
          status: manifest?.safety?.requires_lab_mode ? 'lab-only' : 'ready',
        };
      });

      return tools;
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
};

export const useTool = (toolName: string) => {
  return useQuery({
    queryKey: ['tool', toolName],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tools')
        .select('*')
        .eq('name', toolName.toLowerCase())
        .single();

      if (error) throw error;

      let manifest: ToolManifest | undefined;
      try {
        manifest = yaml.load(data.manifest_yaml) as ToolManifest;
      } catch (e) {
        console.error(`Failed to parse manifest for tool ${toolName}:`, e);
      }

      return {
        id: data.id,
        name: data.name,
        manifest_yaml: data.manifest_yaml,
        manifest,
      };
    },
    enabled: !!toolName,
  });
};

