import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Target, Settings, Zap, Shield, AlertTriangle } from "lucide-react";

interface NucleiExecutionFormProps {
  parameters: Record<string, unknown>;
  onParameterChange: (key: string, value: unknown) => void;
}

export const NucleiExecutionForm: React.FC<NucleiExecutionFormProps> = ({
  parameters,
  onParameterChange
}) => {
  const severityLevels = [
    { value: "critical", label: "Critical", color: "destructive" },
    { value: "high", label: "High", color: "destructive" },
    { value: "medium", label: "Medium", color: "default" },
    { value: "low", label: "Low", color: "secondary" },
    { value: "info", label: "Info", color: "outline" }
  ];

  const templateCategories = [
    { value: "all", label: "All Templates", description: "Run all available templates" },
    { value: "safe-defaults", label: "Safe Defaults", description: "Only safe, non-intrusive templates" },
    { value: "cves", label: "CVEs", description: "Common Vulnerabilities and Exposures" },
    { value: "exposures", label: "Exposures", description: "Information disclosure templates" },
    { value: "vulnerabilities", label: "Vulnerabilities", description: "Security vulnerability templates" },
    { value: "misconfiguration", label: "Misconfigurations", description: "Configuration issues" },
    { value: "default-logins", label: "Default Logins", description: "Default credential checks" },
    { value: "takeovers", label: "Takeovers", description: "Subdomain takeover templates" },
    { value: "technologies", label: "Technologies", description: "Technology detection" }
  ];

  const outputFormats = [
    { value: "json", label: "JSON", description: "Machine-readable JSON format" },
    { value: "yaml", label: "YAML", description: "Human-readable YAML format" },
    { value: "txt", label: "Text", description: "Plain text format" },
    { value: "markdown", label: "Markdown", description: "Markdown format" }
  ];

  const handleSeverityChange = (severity: string, checked: boolean) => {
    const currentSeverities = parameters.severity ? parameters.severity.split(',') : [];
    let newSeverities;
    
    if (checked) {
      newSeverities = [...currentSeverities, severity];
    } else {
      newSeverities = currentSeverities.filter(s => s !== severity);
    }
    
    onParameterChange("severity", newSeverities.join(','));
  };

  const isSeveritySelected = (severity: string) => {
    return parameters.severity ? parameters.severity.split(',').includes(severity) : false;
  };

  return (
    <div className="space-y-6">
      {/* Target Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Target Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="target">Target URL/Domain</Label>
            <Input
              id="target"
              placeholder="https://example.com, http://192.168.1.1, example.com"
              value={parameters.target || ""}
              onChange={(e) => onParameterChange("target", e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Enter URLs, IP addresses, or domains. Separate multiple targets with commas or new lines.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="targetFile">Target File (Optional)</Label>
            <Input
              id="targetFile"
              placeholder="/path/to/targets.txt"
              value={parameters.targetFile || ""}
              onChange={(e) => onParameterChange("targetFile", e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Path to file containing target URLs (one per line)
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Template Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Template Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="templates">Template Category</Label>
            <Select 
              value={parameters.templates || "all"} 
              onValueChange={(value) => onParameterChange("templates", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select template category" />
              </SelectTrigger>
              <SelectContent>
                {templateCategories.map((category) => (
                  <SelectItem key={category.value} value={category.value}>
                    <div className="flex flex-col">
                      <span>{category.label}</span>
                      <span className="text-xs text-muted-foreground">{category.description}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="customTemplates">Custom Templates (Optional)</Label>
            <Input
              id="customTemplates"
              placeholder="/path/to/custom-templates"
              value={parameters.customTemplates || ""}
              onChange={(e) => onParameterChange("customTemplates", e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Path to custom template directory
            </p>
          </div>

          <div className="space-y-3">
            <Label>Severity Levels</Label>
            <div className="grid grid-cols-2 gap-3">
              {severityLevels.map((severity) => (
                <div key={severity.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={severity.value}
                    checked={isSeveritySelected(severity.value)}
                    onCheckedChange={(checked) => handleSeverityChange(severity.value, checked as boolean)}
                  />
                  <Label htmlFor={severity.value} className="flex items-center gap-2">
                    <Badge variant={severity.color as "default" | "secondary" | "destructive" | "outline"} className="text-xs">
                      {severity.label}
                    </Badge>
                  </Label>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Performance Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="rate">Concurrent Requests</Label>
              <Input
                id="rate"
                type="number"
                min="1"
                max="1000"
                placeholder="150"
                value={parameters.rate || "150"}
                onChange={(e) => onParameterChange("rate", e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Number of concurrent requests (1-1000)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="timeout">Timeout (seconds)</Label>
              <Input
                id="timeout"
                type="number"
                min="1"
                max="60"
                placeholder="5"
                value={parameters.timeout || "5"}
                onChange={(e) => onParameterChange("timeout", e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Request timeout in seconds (1-60)
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="retries">Retries</Label>
            <Input
              id="retries"
              type="number"
              min="0"
              max="5"
              placeholder="1"
              value={parameters.retries || "1"}
              onChange={(e) => onParameterChange("retries", e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Number of retries for failed requests (0-5)
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Output Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Output Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="outputFormat">Output Format</Label>
            <Select 
              value={parameters.outputFormat || "json"} 
              onValueChange={(value) => onParameterChange("outputFormat", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select output format" />
              </SelectTrigger>
              <SelectContent>
                {outputFormats.map((format) => (
                  <SelectItem key={format.value} value={format.value}>
                    <div className="flex flex-col">
                      <span>{format.label}</span>
                      <span className="text-xs text-muted-foreground">{format.description}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="outputFile">Output File (Optional)</Label>
            <Input
              id="outputFile"
              placeholder="/path/to/output.json"
              value={parameters.outputFile || ""}
              onChange={(e) => onParameterChange("outputFile", e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Path to save output file
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="additionalFlags">Additional Flags</Label>
            <Textarea
              id="additionalFlags"
              placeholder="e.g., -silent -no-color -update-templates"
              value={parameters.additionalFlags || ""}
              onChange={(e) => onParameterChange("additionalFlags", e.target.value)}
              rows={2}
            />
            <div className="flex flex-wrap gap-2 mt-2">
              <Badge variant="outline" className="text-xs">-silent: Silent mode</Badge>
              <Badge variant="outline" className="text-xs">-no-color: No colors</Badge>
              <Badge variant="outline" className="text-xs">-update-templates: Update templates</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security Notice */}
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          <strong>Important:</strong> Nuclei can perform intrusive scans that may affect target systems. 
          Only use on systems you own or have explicit permission to test. Some templates may trigger 
          security alerts or cause service disruption.
        </AlertDescription>
      </Alert>
    </div>
  );
};
