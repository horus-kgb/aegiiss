import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Target, Settings, Zap, Shield, Globe, FileText } from "lucide-react";

interface BurpSuiteExecutionFormProps {
  parameters: Record<string, unknown>;
  onParameterChange: (key: string, value: unknown) => void;
}

export const BurpSuiteExecutionForm: React.FC<BurpSuiteExecutionFormProps> = ({
  parameters,
  onParameterChange
}) => {
  const scanTypes = [
    { value: "passive", label: "Passive Scan", description: "Safe, non-intrusive scanning" },
    { value: "active", label: "Active Scan", description: "Comprehensive vulnerability scanning" },
    { value: "crawl", label: "Crawl", description: "Spider and discover content" },
    { value: "audit", label: "Audit", description: "Full security audit" }
  ];

  const scanSpeeds = [
    { value: "thorough", label: "Thorough", description: "Slow but comprehensive" },
    { value: "balanced", description: "Balanced speed and coverage" },
    { value: "fast", label: "Fast", description: "Quick scan with basic checks" },
    { value: "custom", label: "Custom", description: "Custom scan configuration" }
  ];

  const vulnerabilityTypes = [
    { value: "sql_injection", label: "SQL Injection", description: "SQL injection vulnerabilities" },
    { value: "xss", label: "Cross-Site Scripting (XSS)", description: "XSS vulnerabilities" },
    { value: "csrf", label: "CSRF", description: "Cross-Site Request Forgery" },
    { value: "file_upload", label: "File Upload", description: "File upload vulnerabilities" },
    { value: "directory_traversal", label: "Directory Traversal", description: "Path traversal issues" },
    { value: "command_injection", label: "Command Injection", description: "OS command injection" },
    { value: "xxe", label: "XXE", description: "XML External Entity" },
    { value: "ssrf", label: "SSRF", description: "Server-Side Request Forgery" },
    { value: "ldap_injection", label: "LDAP Injection", description: "LDAP injection vulnerabilities" },
    { value: "no_sql_injection", label: "NoSQL Injection", description: "NoSQL injection issues" }
  ];

  const handleVulnerabilityChange = (vuln: string, checked: boolean) => {
    const currentVulns = parameters.vulnerabilityTypes ? parameters.vulnerabilityTypes.split(',') : [];
    let newVulns;
    
    if (checked) {
      newVulns = [...currentVulns, vuln];
    } else {
      newVulns = currentVulns.filter(v => v !== vuln);
    }
    
    onParameterChange("vulnerabilityTypes", newVulns.join(','));
  };

  const isVulnerabilitySelected = (vuln: string) => {
    return parameters.vulnerabilityTypes ? parameters.vulnerabilityTypes.split(',').includes(vuln) : false;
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
            <Label htmlFor="target">Target URL</Label>
            <Input
              id="target"
              placeholder="https://example.com, http://192.168.1.100:8080"
              value={parameters.target || ""}
              onChange={(e) => onParameterChange("target", e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Enter the target URL including protocol and port if needed
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="scope">Scope Configuration</Label>
            <Textarea
              id="scope"
              placeholder="https://example.com/*&#10;https://api.example.com/*"
              value={parameters.scope || ""}
              onChange={(e) => onParameterChange("scope", e.target.value)}
              rows={3}
            />
            <p className="text-xs text-muted-foreground">
              Define scope rules (one per line). Use * for wildcards.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="exclusions">Exclusions</Label>
            <Textarea
              id="exclusions"
              placeholder="https://example.com/logout&#10;https://example.com/admin/delete"
              value={parameters.exclusions || ""}
              onChange={(e) => onParameterChange("exclusions", e.target.value)}
              rows={2}
            />
            <p className="text-xs text-muted-foreground">
              URLs to exclude from scanning (one per line)
            </p>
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
              value={parameters.scanType || "active"} 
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
            <Label htmlFor="scanSpeed">Scan Speed</Label>
            <Select 
              value={parameters.scanSpeed || "balanced"} 
              onValueChange={(value) => onParameterChange("scanSpeed", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select scan speed" />
              </SelectTrigger>
              <SelectContent>
                {scanSpeeds.map((speed) => (
                  <SelectItem key={speed.value} value={speed.value}>
                    <div className="flex flex-col">
                      <span>{speed.label}</span>
                      <span className="text-xs text-muted-foreground">{speed.description}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="maxRequests">Maximum Requests</Label>
            <Input
              id="maxRequests"
              type="number"
              min="1"
              max="10000"
              placeholder="1000"
              value={parameters.maxRequests || "1000"}
              onChange={(e) => onParameterChange("maxRequests", e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Maximum number of requests to send (1-10000)
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Vulnerability Types */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Vulnerability Types
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <Label>Select Vulnerability Types to Scan For</Label>
            <div className="grid grid-cols-2 gap-3">
              {vulnerabilityTypes.map((vuln) => (
                <div key={vuln.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={vuln.value}
                    checked={isVulnerabilitySelected(vuln.value)}
                    onCheckedChange={(checked) => handleVulnerabilityChange(vuln.value, checked as boolean)}
                  />
                  <Label htmlFor={vuln.value} className="flex flex-col">
                    <span className="text-sm">{vuln.label}</span>
                    <span className="text-xs text-muted-foreground">{vuln.description}</span>
                  </Label>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Authentication */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Authentication
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="loginUrl">Login URL (Optional)</Label>
            <Input
              id="loginUrl"
              placeholder="https://example.com/login"
              value={parameters.loginUrl || ""}
              onChange={(e) => onParameterChange("loginUrl", e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              URL for authentication if required
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                placeholder="admin, test@example.com"
                value={parameters.username || ""}
                onChange={(e) => onParameterChange("username", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="password123"
                value={parameters.password || ""}
                onChange={(e) => onParameterChange("password", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="authMethod">Authentication Method</Label>
            <Select 
              value={parameters.authMethod || "form"} 
              onValueChange={(value) => onParameterChange("authMethod", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select auth method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="form">Form-based</SelectItem>
                <SelectItem value="basic">HTTP Basic</SelectItem>
                <SelectItem value="digest">HTTP Digest</SelectItem>
                <SelectItem value="bearer">Bearer Token</SelectItem>
                <SelectItem value="cookie">Cookie-based</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Advanced Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Advanced Options
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="userAgent">Custom User Agent</Label>
            <Input
              id="userAgent"
              placeholder="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
              value={parameters.userAgent || ""}
              onChange={(e) => onParameterChange("userAgent", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="proxy">Proxy Configuration</Label>
            <Input
              id="proxy"
              placeholder="127.0.0.1:8080"
              value={parameters.proxy || ""}
              onChange={(e) => onParameterChange("proxy", e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Proxy server (host:port) for traffic routing
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="additionalFlags">Additional Options</Label>
            <Textarea
              id="additionalFlags"
              placeholder="--follow-redirects&#10;--ignore-ssl-errors&#10;--max-redirects 5"
              value={parameters.additionalFlags || ""}
              onChange={(e) => onParameterChange("additionalFlags", e.target.value)}
              rows={3}
            />
            <div className="flex flex-wrap gap-2 mt-2">
              <Badge variant="outline" className="text-xs">--follow-redirects: Follow redirects</Badge>
              <Badge variant="outline" className="text-xs">--ignore-ssl-errors: Ignore SSL errors</Badge>
              <Badge variant="outline" className="text-xs">--max-redirects: Max redirects</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Output Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Output Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="outputFormat">Output Format</Label>
            <Select 
              value={parameters.outputFormat || "html"} 
              onValueChange={(value) => onParameterChange("outputFormat", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select output format" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="html">HTML Report</SelectItem>
                <SelectItem value="xml">XML Report</SelectItem>
                <SelectItem value="json">JSON Report</SelectItem>
                <SelectItem value="csv">CSV Report</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="outputFile">Output File</Label>
            <Input
              id="outputFile"
              placeholder="/path/to/burp-report.html"
              value={parameters.outputFile || ""}
              onChange={(e) => onParameterChange("outputFile", e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Path to save the scan report
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Security Notice */}
      <Alert>
        <Shield className="h-4 w-4" />
        <AlertDescription>
          <strong>Best Practices:</strong> Always obtain proper authorization before scanning web applications. 
          Use appropriate scan speeds to avoid overwhelming target servers. Review and validate all findings 
          before reporting vulnerabilities.
        </AlertDescription>
      </Alert>
    </div>
  );
};
