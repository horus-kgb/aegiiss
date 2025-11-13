import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Target, Settings, Zap, Shield } from "lucide-react";

interface NmapExecutionFormProps {
  parameters: Record<string, unknown>;
  onParameterChange: (key: string, value: unknown) => void;
}

export const NmapExecutionForm: React.FC<NmapExecutionFormProps> = ({
  parameters,
  onParameterChange
}) => {
  const scanTypes = [
    { value: "syn", label: "SYN Scan (-sS)", description: "Stealthy TCP SYN scan" },
    { value: "connect", label: "Connect Scan (-sT)", description: "Full TCP connection scan" },
    { value: "udp", label: "UDP Scan (-sU)", description: "UDP port scan" },
    { value: "ack", label: "ACK Scan (-sA)", description: "TCP ACK scan" },
    { value: "fin", label: "FIN Scan (-sF)", description: "TCP FIN scan" },
    { value: "null", label: "NULL Scan (-sN)", description: "TCP NULL scan" },
    { value: "xmas", label: "XMAS Scan (-sX)", description: "TCP XMAS scan" }
  ];

  const timingTemplates = [
    { value: "T0", label: "Paranoid (T0)", description: "Very slow, very stealthy" },
    { value: "T1", label: "Sneaky (T1)", description: "Slow, stealthy" },
    { value: "T2", label: "Polite (T2)", description: "Slower, polite" },
    { value: "T3", label: "Normal (T3)", description: "Default timing" },
    { value: "T4", label: "Aggressive (T4)", description: "Faster, more aggressive" },
    { value: "T5", label: "Insane (T5)", description: "Fastest, most aggressive" }
  ];

  const outputFormats = [
    { value: "xml", label: "XML (-oX)", description: "Machine-readable XML format" },
    { value: "nmap", label: "Nmap (-oN)", description: "Human-readable nmap format" },
    { value: "grepable", label: "Grepable (-oG)", description: "Grep-friendly format" },
    { value: "all", label: "All Formats (-oA)", description: "All output formats" }
  ];

  const commonPortRanges = [
    { value: "22,80,443,3389,8080", label: "Common Ports", description: "SSH, HTTP, HTTPS, RDP, Alt HTTP" },
    { value: "1-1000", label: "Well-known Ports", description: "Ports 1-1000" },
    { value: "1-10000", label: "Extended Range", description: "Ports 1-10000" },
    { value: "1-65535", label: "All Ports", description: "Complete port range" },
    { value: "custom", label: "Custom Range", description: "Specify custom port range" }
  ];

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
            <Label htmlFor="target">Target Host/Network</Label>
            <Input
              id="target"
              placeholder="192.168.1.1, 10.0.0.0/24, example.com"
              value={parameters.target || ""}
              onChange={(e) => onParameterChange("target", e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Enter IP addresses, CIDR ranges, or hostnames. Separate multiple targets with commas.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ports">Port Range</Label>
            <Select 
              value={parameters.portRange || "1-1000"} 
              onValueChange={(value) => onParameterChange("ports", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select port range" />
              </SelectTrigger>
              <SelectContent>
                {commonPortRanges.map((range) => (
                  <SelectItem key={range.value} value={range.value}>
                    <div className="flex flex-col">
                      <span>{range.label}</span>
                      <span className="text-xs text-muted-foreground">{range.description}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {parameters.portRange === "custom" && (
              <Input
                placeholder="e.g., 80,443,8080-8090,22"
                value={parameters.customPorts || ""}
                onChange={(e) => onParameterChange("customPorts", e.target.value)}
              />
            )}
          </div>
        </CardContent>
      </Card>

      {/* Scan Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Scan Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="scanType">Scan Type</Label>
            <Select 
              value={parameters.scanType || "syn"} 
              onValueChange={(value) => onParameterChange("scanType", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select scan type" />
              </SelectTrigger>
              <SelectContent>
                {scanTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    <div className="flex flex-col">
                      <span>{type.label}</span>
                      <span className="text-xs text-muted-foreground">{type.description}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="timing">Timing Template</Label>
            <Select 
              value={parameters.timing || "T3"} 
              onValueChange={(value) => onParameterChange("timing", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select timing" />
              </SelectTrigger>
              <SelectContent>
                {timingTemplates.map((timing) => (
                  <SelectItem key={timing.value} value={timing.value}>
                    <div className="flex flex-col">
                      <span>{timing.label}</span>
                      <span className="text-xs text-muted-foreground">{timing.description}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="outputFormat">Output Format</Label>
            <Select 
              value={parameters.outputFormat || "xml"} 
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
        </CardContent>
      </Card>

      {/* Advanced Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Advanced Options
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="additionalFlags">Additional Flags</Label>
            <Textarea
              id="additionalFlags"
              placeholder="e.g., -sV -sC -A --script vuln"
              value={parameters.additionalFlags || ""}
              onChange={(e) => onParameterChange("additionalFlags", e.target.value)}
              rows={3}
            />
            <div className="flex flex-wrap gap-2 mt-2">
              <Badge variant="outline" className="text-xs">-sV: Service version detection</Badge>
              <Badge variant="outline" className="text-xs">-sC: Default scripts</Badge>
              <Badge variant="outline" className="text-xs">-A: Aggressive scan</Badge>
              <Badge variant="outline" className="text-xs">--script: Custom scripts</Badge>
            </div>
          </div>

          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              <strong>Legal Notice:</strong> Only scan systems you own or have explicit permission to test. 
              Unauthorized scanning may violate laws and terms of service.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
};
