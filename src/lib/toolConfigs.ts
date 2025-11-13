export interface ToolConfig {
  name: string;
  parameters: Record<string, any>;
  presets: Array<{
    name: string;
    description: string;
    parameters: Record<string, any>;
  }>;
}

// Externalized tool configs. Start by overriding selectively; fallback remains in ToolExecutionDialog.
export const toolConfigs: Record<string, ToolConfig> = {};


