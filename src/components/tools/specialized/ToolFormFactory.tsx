import React from 'react';
import { NmapExecutionForm } from './NmapExecutionForm';
import { NucleiExecutionForm } from './NucleiExecutionForm';
import { MetasploitExecutionForm } from './MetasploitExecutionForm';
import { BurpSuiteExecutionForm } from './BurpSuiteExecutionForm';

interface ToolFormFactoryProps {
  toolName: string;
  parameters: Record<string, unknown>;
  onParameterChange: (key: string, value: unknown) => void;
}

export const ToolFormFactory: React.FC<ToolFormFactoryProps> = ({
  toolName,
  parameters,
  onParameterChange
}) => {
  // Map tool names to their specialized forms
  const toolFormMap: Record<string, React.ComponentType<ToolFormFactoryProps>> = {
    'Nmap': NmapExecutionForm,
    'nmap': NmapExecutionForm,
    'Nuclei': NucleiExecutionForm,
    'nuclei': NucleiExecutionForm,
    'Metasploit Framework': MetasploitExecutionForm,
    'metasploit': MetasploitExecutionForm,
    'msfconsole': MetasploitExecutionForm,
    'Burp Suite': BurpSuiteExecutionForm,
    'burpsuite': BurpSuiteExecutionForm,
    'burp': BurpSuiteExecutionForm,
  };

  // Get the specialized form component
  const SpecializedForm = toolFormMap[toolName];

  if (SpecializedForm) {
    return (
      <SpecializedForm
        parameters={parameters}
        onParameterChange={onParameterChange}
      />
    );
  }

  // Fallback to generic form for unsupported tools
  return <GenericToolForm parameters={parameters} onParameterChange={onParameterChange} />;
};

// Generic form for tools that don't have specialized forms yet
const GenericToolForm: React.FC<{
  parameters: Record<string, unknown>;
  onParameterChange: (key: string, value: unknown) => void;
}> = ({ parameters, onParameterChange }) => {
  return (
    <div className="space-y-6">
      <div className="bg-muted p-4 rounded-lg">
        <h3 className="font-medium mb-2">Generic Tool Configuration</h3>
        <p className="text-sm text-muted-foreground mb-4">
          This tool doesn't have a specialized interface yet. Use the generic form below.
        </p>
        
        <div className="space-y-4">
          {Object.entries(parameters).map(([key, defaultValue]) => (
            <div key={key} className="space-y-2">
              <label className="text-sm font-medium">
                {key.charAt(0).toUpperCase() + key.slice(1)}
              </label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground"
                placeholder={String(defaultValue)}
                value={parameters[key] || ""}
                onChange={(e) => onParameterChange(key, e.target.value)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
