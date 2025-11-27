import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { FileUpload } from "@/components/ui/file-upload";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Save, Target, Layers, Settings, Activity, ShieldCheck, UploadCloud, SlidersHorizontal, Zap, Info } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { BUILT_IN_NMAP_PROFILES, DEFAULT_NMAP_PARAMETERS, buildNmapPreviewCommand, mergeWithNmapDefaults } from "@/lib/nmap";
import { useToolProfiles, useSaveToolProfile, useDeleteToolProfile } from "@/hooks/useToolProfiles";

interface NmapExecutionFormProps {
  parameters: Record<string, unknown>;
  onParameterChange: (key: string, value: unknown) => void;
  onBulkChange?: (values: Record<string, unknown>) => void;
  labModeEnabled?: boolean;
}

const toStringArray = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.map(item => String(item)).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value.split(',').map(item => item.trim()).filter(Boolean);
  }
  return [];
};

export const NmapExecutionForm: React.FC<NmapExecutionFormProps> = ({
  parameters,
  onParameterChange,
  onBulkChange,
  labModeEnabled = false,
}) => {
  const [advancedMode, setAdvancedMode] = useState(false);
  const [targetTab, setTargetTab] = useState<'single' | 'cidr' | 'list' | 'file'>('single');
  const [profileName, setProfileName] = useState('');
  const [profileDescription, setProfileDescription] = useState('');
  const [activeProfileId, setActiveProfileId] = useState('');
  const { toast } = useToast();
  const { data: savedProfiles } = useToolProfiles('Nmap');
  const saveProfile = useSaveToolProfile();
  const deleteProfile = useDeleteToolProfile();

  const applyBulkChange = (updates: Record<string, unknown>) => {
    if (onBulkChange) {
      onBulkChange(updates);
    } else {
      Object.entries(updates).forEach(([key, value]) => onParameterChange(key, value));
    }
  };

  useEffect(() => {
    const missing: Record<string, unknown> = {};
    Object.entries(DEFAULT_NMAP_PARAMETERS).forEach(([key, value]) => {
      if (parameters[key] === undefined) {
        missing[key] = value;
      }
    });
    if (Object.keys(missing).length > 0) {
      applyBulkChange(missing);
    }
  }, [parameters]);

  useEffect(() => {
    if (parameters.target_mode && typeof parameters.target_mode === 'string') {
      setTargetTab(parameters.target_mode as any);
    }
  }, [parameters.target_mode]);

  const scanFlags = useMemo(() => new Set<string>(toStringArray(parameters.scan_types)), [parameters.scan_types]);

  const toggleScanFlag = (flag: string) => {
    const next = new Set(scanFlags);
    if (next.has(flag)) {
      next.delete(flag);
    } else {
      next.add(flag);
    }
    applyBulkChange({ scan_types: Array.from(next) });
  };

  const outputFormats = useMemo(() => new Set<string>(toStringArray(parameters.output_formats)), [parameters.output_formats]);

  const toggleOutputFormat = (format: string) => {
    const next = new Set(outputFormats);
    if (format === 'xml') {
      return; // XML is mandatory
    }
    if (next.has(format)) {
      next.delete(format);
    } else {
      next.add(format);
    }
    applyBulkChange({ output_formats: Array.from(next) });
  };

  const presetPorts: Record<string, string> = {
    top100: 'top-ports:100',
    top1000: 'top-ports:1000',
    full: '1-65535',
    common: '22,53,80,88,110,135,139,143,389,443,445,465,587,636,993,995,1433,1521,2049,3306,3389,5432,5631,5900,8080,8443',
  };

  const handlePortPresetChange = (preset: string) => {
    if (preset === 'custom') {
      applyBulkChange({ port_preset: 'custom' });
      return;
    }
    const ports = presetPorts[preset] || DEFAULT_NMAP_PARAMETERS.ports;
    applyBulkChange({ port_preset: preset, ports });
  };

  const handleTargetInput = (mode: string, value: string) => {
    setTargetTab(mode as any);
    const updates: Record<string, unknown> = {
      target_mode: mode,
    };
    if (mode === 'list') {
      updates.target_list = value;
    } else if (mode === 'file') {
      updates.target_list = value;
    } else {
      updates.target = value;
    }
    applyBulkChange(updates);
  };

  const handleTargetFile = async (files: File[]) => {
    if (!files.length) return;
    const file = files[0];
    const text = await file.text();
    const trimmed = text.trim();
    applyBulkChange({
      target_mode: 'file',
      target_file_name: file.name,
      target_file_content: trimmed,
      target_list: trimmed,
      target: trimmed.split(/\s+/)[0] || parameters.target || '',
    });
  };

  const availableProfiles = [
    ...BUILT_IN_NMAP_PROFILES.map((preset) => ({
      id: `builtin:${preset.id}`,
      name: preset.name,
      description: preset.description,
      requiresLabMode: preset.requiresLabMode,
      parameters: preset.parameters,
    })),
    ...(savedProfiles || []).map((profile) => ({
      id: profile.id,
      name: profile.profile_name,
      description: profile.description || '',
      requiresLabMode: false,
      parameters: profile.parameters || {},
      deletable: true,
    })),
  ];

  const applyProfile = (profileId: string) => {
    const profile = availableProfiles.find((p) => p.id === profileId);
    if (!profile) return;
    if (profile.requiresLabMode && !labModeEnabled) {
      toast({
        title: "Lab Mode Required",
        description: "This preset requires lab mode. Enable lab mode on the engagement first.",
        variant: "destructive",
      });
      return;
    }
    setActiveProfileId(profileId);
    const merged = mergeWithNmapDefaults(profile.parameters as Record<string, unknown>);
    applyBulkChange(merged);
  };

  const handleSaveProfile = async () => {
    if (!profileName.trim()) {
      toast({ title: "Profile name required", variant: "destructive" });
      return;
    }
    const payload: Record<string, unknown> = { ...parameters };
    payload.target = '';
    payload.target_list = '';
    payload.target_file_content = '';
    payload.target_file_name = '';
    try {
      await saveProfile.mutateAsync({
        tool_name: 'Nmap',
        profile_name: profileName.trim(),
        description: profileDescription.trim(),
        parameters: payload,
      });
      toast({ title: "Profile saved" });
      setProfileName('');
      setProfileDescription('');
    } catch (error) {
      toast({
        title: "Failed to save profile",
        description: error instanceof Error ? error.message : String(error),
        variant: "destructive",
      });
    }
  };

  const handleDeleteProfile = async (profileId: string) => {
    try {
      await deleteProfile.mutateAsync({ id: profileId, tool_name: 'Nmap' });
      if (activeProfileId === profileId) setActiveProfileId('');
      toast({ title: "Profile deleted" });
    } catch (error) {
      toast({
        title: "Failed to delete profile",
        description: error instanceof Error ? error.message : String(error),
        variant: "destructive",
      });
    }
  };

  const commandPreview = useMemo(() => buildNmapPreviewCommand(parameters), [parameters]);

  const scriptCategories = ['default', 'safe', 'vuln', 'discovery', 'auth', 'intrusive'];
  const scriptSet = new Set(toStringArray(parameters.nse_scripts));

  const handleScriptCategoryToggle = (category: string, checked: boolean) => {
    const next = new Set(scriptSet);
    if (checked) {
      next.add(category);
    } else {
      next.delete(category);
    }
    applyBulkChange({ nse_scripts: Array.from(next).join(',') });
  };

  return (
    <div className="space-y-6">
      {/* Header / Quick Controls */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Layers className="h-5 w-5" />
              Quick Controls & Profile Management
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Select engagement, load profiles, toggle modes, and quick scan options.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Quick Scan</span>
              <Switch checked={!advancedMode} onCheckedChange={(checked) => setAdvancedMode(!checked)} />
              <span className="text-xs text-muted-foreground">Advanced</span>
            </div>
            <Badge variant={labModeEnabled ? "default" : "outline"} className={labModeEnabled ? "bg-emerald-600/80" : ""}>
              {labModeEnabled ? "Lab Mode Enabled" : "Lab Mode Off"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Run Profile</Label>
            <Select value={activeProfileId} onValueChange={applyProfile}>
              <SelectTrigger>
                <SelectValue placeholder="Select a profile" />
              </SelectTrigger>
              <SelectContent>
                {availableProfiles.map((profile) => (
                  <SelectItem key={profile.id} value={profile.id}>
                    <div className="flex flex-col">
                      <span>{profile.name}</span>
                      <span className="text-xs text-muted-foreground">{profile.description}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {activeProfileId && availableProfiles.some(p => p.id === activeProfileId && p.deletable) && (
              <Button variant="ghost" size="sm" className="text-xs text-destructive" onClick={() => handleDeleteProfile(activeProfileId)}>
                Delete selected profile
              </Button>
            )}
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Profile Name</Label>
              <Input value={profileName} onChange={(e) => setProfileName(e.target.value)} placeholder="My favorite sweep" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input value={profileDescription} onChange={(e) => setProfileDescription(e.target.value)} placeholder="Optional notes" />
            </div>
          </div>
          <div className="flex justify-end">
            <Button size="sm" className="gap-2" onClick={handleSaveProfile}>
              <Save className="h-4 w-4" />
              Save Profile
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Targets & Scope
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Tabs value={targetTab} onValueChange={(value) => setTargetTab(value as any)}>
            <TabsList className="grid grid-cols-4">
              <TabsTrigger value="single">Single</TabsTrigger>
              <TabsTrigger value="cidr">CIDR / Range</TabsTrigger>
              <TabsTrigger value="list">Multi-line</TabsTrigger>
              <TabsTrigger value="file">Upload</TabsTrigger>
            </TabsList>
            <TabsContent value="single" className="space-y-2">
              <Label>Host or domain</Label>
              <Input
                value={String(parameters.target || '')}
                placeholder="example.com or 10.0.0.5"
                onChange={(e) => handleTargetInput('single', e.target.value)}
              />
            </TabsContent>
            <TabsContent value="cidr" className="space-y-2">
              <Label>CIDR / Range</Label>
              <Input
                value={String(parameters.target || '')}
                placeholder="10.0.0.0/24 or 192.168.1.1-192.168.1.50"
                onChange={(e) => handleTargetInput('cidr', e.target.value)}
              />
            </TabsContent>
            <TabsContent value="list" className="space-y-2">
              <Label>Targets (one per line)</Label>
              <Textarea
                rows={4}
                value={String(parameters.target_list || '')}
                placeholder="host1.example.com&#10;host2.example.com"
                onChange={(e) => handleTargetInput('list', e.target.value)}
              />
            </TabsContent>
            <TabsContent value="file">
              <FileUpload onFilesSelected={handleTargetFile} maxFiles={1} acceptedFileTypes={{ 'Text Files': ['.txt', '.lst'] }} />
              {parameters.target_file_name && (
                <p className="text-xs text-muted-foreground mt-2">
                  Loaded: {String(parameters.target_file_name)}
                </p>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Scan Configuration Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5" />
            Scan Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Port Selection */}
          <div className="space-y-3">
            <Label className="text-base font-medium">Port Configuration</Label>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Port Selection</Label>
                <Select value={String(parameters.port_preset || 'top100')} onValueChange={(value) => handlePortPresetChange(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="top100">Top 100 Ports (--top-ports 100)</SelectItem>
                    <SelectItem value="top1000">Top 1000 Ports (--top-ports 1000)</SelectItem>
                    <SelectItem value="full">All Ports (1-65535)</SelectItem>
                    <SelectItem value="common">Common Ports</SelectItem>
                    <SelectItem value="custom">Custom Range</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {parameters.port_preset === 'custom' && (
                <div className="space-y-2">
                  <Label>Custom Port Range</Label>
                  <Input
                    placeholder="80,443,8080-8090,1-1000"
                    value={String(parameters.ports || '')}
                    onChange={(e) => onParameterChange('ports', e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Scan Modes */}
          <div className="space-y-3">
            <Label className="text-base font-medium">Scan Modes</Label>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {/* Host Discovery */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-muted-foreground">Host Discovery</Label>
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="ping-scan"
                      checked={scanFlags.has('-sn')}
                      onCheckedChange={(checked) => toggleScanFlag('-sn')}
                    />
                    <Label htmlFor="ping-scan" className="text-xs">Ping Scan (-sn)</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="no-ping"
                      checked={Boolean(parameters.skip_host_discovery)}
                      onCheckedChange={(checked) => onParameterChange('skip_host_discovery', checked)}
                    />
                    <Label htmlFor="no-ping" className="text-xs">No Ping (-Pn)</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="arp-ping"
                      checked={Boolean(parameters.arp_ping)}
                      onCheckedChange={(checked) => onParameterChange('arp_ping', checked)}
                    />
                    <Label htmlFor="arp-ping" className="text-xs">ARP Ping (-PR)</Label>
                  </div>
                </div>
              </div>

              {/* Port Scans */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-muted-foreground">Port Scans</Label>
                <div className="space-y-1">
                  {[
                    { flag: '-sS', label: 'SYN Scan' },
                    { flag: '-sT', label: 'TCP Connect' },
                    { flag: '-sA', label: 'ACK Scan' },
                    { flag: '-sW', label: 'Window Scan' },
                    { flag: '-sM', label: 'Maimon Scan' },
                    { flag: '-sN', label: 'Null Scan' },
                    { flag: '-sF', label: 'FIN Scan' },
                    { flag: '-sX', label: 'Xmas Scan' },
                    { flag: '-sU', label: 'UDP Scan' }
                  ].map(({ flag, label }) => (
                    <div key={flag} className="flex items-center space-x-2">
                      <Checkbox
                        id={flag}
                        checked={scanFlags.has(flag)}
                        onCheckedChange={(checked) => toggleScanFlag(flag)}
                      />
                      <Label htmlFor={flag} className="text-xs">{label} ({flag})</Label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Service & Version Detection */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-muted-foreground">Service & Version</Label>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="version-detection"
                      checked={scanFlags.has('-sV')}
                      onCheckedChange={(checked) => toggleScanFlag('-sV')}
                    />
                    <Label htmlFor="version-detection" className="text-xs">Version Detection (-sV)</Label>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Version Intensity (0-9)</Label>
                    <Input
                      type="number"
                      min="0"
                      max="9"
                      value={String(parameters.version_intensity || '7')}
                      onChange={(e) => onParameterChange('version_intensity', e.target.value)}
                      className="h-8"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="version-all"
                      checked={Boolean(parameters.version_all)}
                      onCheckedChange={(checked) => onParameterChange('version_all', checked)}
                    />
                    <Label htmlFor="version-all" className="text-xs">All Versions (--version-all)</Label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* OS & Advanced Detection */}
          <div className="space-y-3">
            <Label className="text-base font-medium">OS & Advanced Detection</Label>
            <div className="grid gap-3 md:grid-cols-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="os-detection"
                  checked={scanFlags.has('-O')}
                  onCheckedChange={(checked) => toggleScanFlag('-O')}
                />
                <Label htmlFor="os-detection" className="text-sm">OS Detection (-O)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="aggressive"
                  checked={scanFlags.has('-A')}
                  onCheckedChange={(checked) => toggleScanFlag('-A')}
                />
                <Label htmlFor="aggressive" className="text-sm">Aggressive Mode (-A)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="traceroute"
                  checked={Boolean(parameters.traceroute)}
                  onCheckedChange={(checked) => onParameterChange('traceroute', checked)}
                />
                <Label htmlFor="traceroute" className="text-sm">Traceroute (--traceroute)</Label>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {advancedMode && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Scripts, Timing & Performance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Timing Template</Label>
                  <Select value={String(parameters.timing_template || 'T3')} onValueChange={(value) => onParameterChange('timing_template', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {['T0','T1','T2','T3','T4','T5'].map((template) => (
                        <SelectItem key={template} value={template}>
                          {template}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Stats Interval</Label>
                  <Input
                    placeholder="15s"
                    value={String(parameters.stats_interval || '')}
                    onChange={(e) => onParameterChange('stats_interval', e.target.value)}
                  />
                </div>
              </div>

              {/* NSE (Nmap Scripting Engine) */}
              <div className="space-y-3">
                <Label className="text-base font-medium">NSE (Nmap Scripting Engine)</Label>
                
                {/* Category Multi-Select */}
                <div className="space-y-2">
                  <Label className="text-sm">Script Categories</Label>
                  <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
                    {[
                      { category: 'default', label: 'Default', description: 'Safe default scripts' },
                      { category: 'safe', label: 'Safe', description: 'Non-intrusive scripts' },
                      { category: 'vuln', label: 'Vulnerability', description: 'Vulnerability detection', requiresLab: false },
                      { category: 'discovery', label: 'Discovery', description: 'Host and service discovery' },
                      { category: 'auth', label: 'Authentication', description: 'Authentication bypass' },
                      { category: 'intrusive', label: 'Intrusive', description: 'Potentially harmful scripts', requiresLab: true },
                      { category: 'exploit', label: 'Exploit', description: 'Exploitation scripts', requiresLab: true },
                      { category: 'malware', label: 'Malware', description: 'Malware detection', requiresLab: true },
                      { category: 'dns', label: 'DNS', description: 'DNS enumeration' },
                      { category: 'http', label: 'HTTP', description: 'Web application testing' },
                      { category: 'ssl', label: 'SSL/TLS', description: 'SSL/TLS security checks' },
                      { category: 'smtp', label: 'SMTP', description: 'Email server testing' }
                    ].map(({ category, label, description, requiresLab }) => (
                      <div key={category} className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`script-${category}`}
                            checked={scriptSet.has(category)}
                            disabled={requiresLab && !labModeEnabled}
                            onCheckedChange={(checked) => handleScriptCategoryToggle(category, checked === true)}
                          />
                          <Label htmlFor={`script-${category}`} className="text-xs font-medium">
                            {label}
                            {requiresLab && !labModeEnabled && <span className="text-red-500 ml-1">*</span>}
                          </Label>
                        </div>
                        <p className="text-xs text-muted-foreground ml-6">{description}</p>
                      </div>
                    ))}
                  </div>
                  {!labModeEnabled && (
                    <Alert>
                      <Info className="h-4 w-4" />
                      <AlertDescription className="text-xs">
                        Scripts marked with * require Lab Mode to be enabled for safety.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>

                {/* Custom Script Patterns */}
                <div className="space-y-2">
                  <Label className="text-sm">Custom Script Patterns</Label>
                  <Textarea
                    rows={2}
                    placeholder="smb-vuln*,http-title,ssl-cert,custom-script.nse"
                    value={String(parameters.nse_scripts || '')}
                    onChange={(e) => onParameterChange('nse_scripts', e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter script names or patterns. Use wildcards (*) for pattern matching.
                  </p>
                </div>

                {/* Script Arguments Editor */}
                <div className="space-y-2">
                  <Label className="text-sm">Script Arguments (--script-args)</Label>
                  <Textarea
                    rows={2}
                    placeholder="user=admin,pass=123,http.useragent='Custom Agent'"
                    value={String(parameters.script_args || '')}
                    onChange={(e) => onParameterChange('script_args', e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Key/value pairs for script arguments. Format: key=value,key2=value2
                  </p>
                </div>
              </div>

              {/* Performance & Timing */}
              <div className="space-y-3">
                <Label className="text-base font-medium">Performance & Timing</Label>
                
                {/* Rate Control */}
                <div className="space-y-2">
                  <Label className="text-sm">Rate Control</Label>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label className="text-xs">Max Rate (--max-rate)</Label>
                      <Input 
                        className="h-8"
                        type="number"
                        value={String(parameters.max_rate || '')} 
                        onChange={(e) => onParameterChange('max_rate', e.target.value)} 
                        placeholder="1000" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Min Rate (--min-rate)</Label>
                      <Input 
                        className="h-8"
                        type="number"
                        value={String(parameters.min_rate || '')} 
                        onChange={(e) => onParameterChange('min_rate', e.target.value)} 
                        placeholder="100" 
                      />
                    </div>
                  </div>
                </div>

                {/* Parallelism */}
                <div className="space-y-2">
                  <Label className="text-sm">Parallelism</Label>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label className="text-xs">Max Parallelism (--max-parallelism)</Label>
                      <Input 
                        className="h-8"
                        type="number"
                        value={String(parameters.max_parallelism || '')} 
                        onChange={(e) => onParameterChange('max_parallelism', e.target.value)} 
                        placeholder="50" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Min Parallelism (--min-parallelism)</Label>
                      <Input 
                        className="h-8"
                        type="number"
                        value={String(parameters.min_parallelism || '')} 
                        onChange={(e) => onParameterChange('min_parallelism', e.target.value)} 
                        placeholder="1" 
                      />
                    </div>
                  </div>
                </div>

                {/* Timeout Settings */}
                <div className="space-y-2">
                  <Label className="text-sm">Timeout Settings</Label>
                  <div className="grid gap-3 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label className="text-xs">Host Timeout (--host-timeout)</Label>
                      <Input 
                        className="h-8"
                        value={String(parameters.host_timeout || '')} 
                        onChange={(e) => onParameterChange('host_timeout', e.target.value)} 
                        placeholder="30m" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Max Retries (--max-retries)</Label>
                      <Input 
                        className="h-8"
                        type="number"
                        value={String(parameters.max_retries || '')} 
                        onChange={(e) => onParameterChange('max_retries', e.target.value)} 
                        placeholder="3" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Scan Delay (--scan-delay)</Label>
                      <Input 
                        className="h-8"
                        value={String(parameters.scan_delay || '')} 
                        onChange={(e) => onParameterChange('scan_delay', e.target.value)} 
                        placeholder="1s" 
                      />
                    </div>
                  </div>
                </div>

                {/* RTT Settings */}
                <div className="space-y-2">
                  <Label className="text-sm">RTT Settings</Label>
                  <div className="grid gap-3 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label className="text-xs">Initial RTT Timeout (--initial-rtt-timeout)</Label>
                      <Input 
                        className="h-8"
                        value={String(parameters.initial_rtt_timeout || '')} 
                        onChange={(e) => onParameterChange('initial_rtt_timeout', e.target.value)} 
                        placeholder="200ms" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Min RTT Timeout (--min-rtt-timeout)</Label>
                      <Input 
                        className="h-8"
                        value={String(parameters.min_rtt_timeout || '')} 
                        onChange={(e) => onParameterChange('min_rtt_timeout', e.target.value)} 
                        placeholder="100ms" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Max RTT Timeout (--max-rtt-timeout)</Label>
                      <Input 
                        className="h-8"
                        value={String(parameters.max_rtt_timeout || '')} 
                        onChange={(e) => onParameterChange('max_rtt_timeout', e.target.value)} 
                        placeholder="300ms" 
                      />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Detection & Service Options
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Version Intensity (0-9)</Label>
                  <Select value={String(parameters.version_intensity || '7')} onValueChange={(value) => onParameterChange('version_intensity', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {['0','1','2','3','4','5','6','7','8','9'].map((intensity) => (
                        <SelectItem key={intensity} value={intensity}>
                          {intensity} {intensity === '0' && '(Light)'} {intensity === '7' && '(Default)'} {intensity === '9' && '(All probes)'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>OS Detection Limit</Label>
                  <Input value={String(parameters.os_detection_limit || '')} onChange={(e) => onParameterChange('os_detection_limit', e.target.value)} placeholder="e.g., 3" />
                </div>
              </div>

              <div className="flex flex-wrap gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="version-light"
                    checked={Boolean(parameters.version_light)}
                    onCheckedChange={(checked) => onParameterChange('version_light', checked === true)}
                  />
                  <Label htmlFor="version-light">Version Light (--version-light)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="version-all"
                    checked={Boolean(parameters.version_all)}
                    onCheckedChange={(checked) => onParameterChange('version_all', checked === true)}
                  />
                  <Label htmlFor="version-all">Version All (--version-all)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="version-trace"
                    checked={Boolean(parameters.version_trace)}
                    onCheckedChange={(checked) => onParameterChange('version_trace', checked === true)}
                  />
                  <Label htmlFor="version-trace">Version Trace</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="os-detection-guess"
                    checked={Boolean(parameters.os_detection_guess)}
                    onCheckedChange={(checked) => onParameterChange('os_detection_guess', checked === true)}
                  />
                  <Label htmlFor="os-detection-guess">OS Guess (--osscan-guess)</Label>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>DNS Servers</Label>
                  <Input value={String(parameters.dns_servers || '')} onChange={(e) => onParameterChange('dns_servers', e.target.value)} placeholder="8.8.8.8,1.1.1.1" />
                </div>
                <div className="space-y-2">
                  <Label>Script Timeout</Label>
                  <Input value={String(parameters.script_timeout || '')} onChange={(e) => onParameterChange('script_timeout', e.target.value)} placeholder="e.g., 30s" />
                </div>
              </div>

              <div className="flex flex-wrap gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="system-dns"
                    checked={Boolean(parameters.system_dns)}
                    onCheckedChange={(checked) => onParameterChange('system_dns', checked === true)}
                  />
                  <Label htmlFor="system-dns">System DNS (--system-dns)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="resolve-all"
                    checked={Boolean(parameters.resolve_all)}
                    onCheckedChange={(checked) => onParameterChange('resolve_all', checked === true)}
                  />
                  <Label htmlFor="resolve-all">Resolve All (-R)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="never-dns"
                    checked={Boolean(parameters.never_dns)}
                    onCheckedChange={(checked) => onParameterChange('never_dns', checked === true)}
                  />
                  <Label htmlFor="never-dns">Never DNS (-n)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="ipv6"
                    checked={Boolean(parameters.ipv6)}
                    onCheckedChange={(checked) => onParameterChange('ipv6', checked === true)}
                  />
                  <Label htmlFor="ipv6">IPv6 Scanning (-6)</Label>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Output & Advanced Evasion
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Output Options */}
              <div className="space-y-3">
                <Label className="text-base font-medium">Output Options</Label>
                
                {/* Output Format Selection */}
                <div className="space-y-2">
                  <Label className="text-sm">Output Formats</Label>
                  <div className="grid gap-2 md:grid-cols-2">
                    {[
                      { format: 'xml', label: 'XML (-oX)', description: 'Machine-readable XML format (required)', disabled: true },
                      { format: 'normal', label: 'Normal (-oN)', description: 'Human-readable nmap format' },
                      { format: 'grepable', label: 'Grepable (-oG)', description: 'Grep-friendly format' },
                      { format: 'json', label: 'JSON', description: 'Convert XML to JSON internally' }
                    ].map(({ format, label, description, disabled }) => (
                      <div key={format} className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`output-${format}`}
                            checked={format === 'xml' ? true : outputFormats.has(format)}
                            disabled={disabled}
                            onCheckedChange={() => toggleOutputFormat(format)}
                          />
                          <Label htmlFor={`output-${format}`} className="text-xs font-medium">{label}</Label>
                        </div>
                        <p className="text-xs text-muted-foreground ml-6">{description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Storage Options */}
                <div className="space-y-2">
                  <Label className="text-sm">Storage & Attachment Options</Label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="store-artifacts"
                        checked={Boolean(parameters.store_raw_artifacts)}
                        onCheckedChange={(checked) => onParameterChange('store_raw_artifacts', checked)}
                      />
                      <Label htmlFor="store-artifacts" className="text-xs">Store raw artifacts</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="attach-to-report"
                        checked={Boolean(parameters.attach_to_engagement_report)}
                        onCheckedChange={(checked) => onParameterChange('attach_to_engagement_report', checked)}
                      />
                      <Label htmlFor="attach-to-report" className="text-xs">Attach results to engagement report</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="save-to-project"
                        checked={Boolean(parameters.save_to_project_artifacts)}
                        onCheckedChange={(checked) => onParameterChange('save_to_project_artifacts', checked)}
                      />
                      <Label htmlFor="save-to-project" className="text-xs">Save to project artifacts</Label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Exclude Targets</Label>
                <Input
                  placeholder="Comma separated hosts to exclude"
                  value={String(parameters.exclude_targets || '')}
                  onChange={(e) => onParameterChange('exclude_targets', e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Verbosity & Debug</Label>
                <div className="grid gap-3 md:grid-cols-2">
                  <Select value={String(parameters.verbose_level || '0')} onValueChange={(value) => onParameterChange('verbose_level', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Verbosity Level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">No verbosity</SelectItem>
                      <SelectItem value="1">Verbose (-v)</SelectItem>
                      <SelectItem value="2">Very verbose (-vv)</SelectItem>
                      <SelectItem value="3">Maximum verbose (-vvv)</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={String(parameters.debug_level || '0')} onValueChange={(value) => onParameterChange('debug_level', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Debug Level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">No debug</SelectItem>
                      <SelectItem value="1">Debug (-d)</SelectItem>
                      <SelectItem value="2">More debug (-dd)</SelectItem>
                      <SelectItem value="3">Maximum debug (-ddd)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Evasion & Stealth Settings */}
              <div className="rounded-lg border p-4">
                <h4 className="font-medium mb-3 text-orange-600 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" />
                  ⚠️ Evasion & Stealth Settings
                </h4>
                {labModeEnabled ? (
                  <div className="space-y-4">
                    {/* Packet Fragmentation */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Packet Fragmentation</Label>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="fragment-packets"
                            checked={Boolean(parameters.fragment_packets)}
                            onCheckedChange={(checked) => onParameterChange('fragment_packets', checked)}
                          />
                          <Label htmlFor="fragment-packets" className="text-xs">Fragment packets (-f)</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="badsum"
                            checked={Boolean(parameters.badsum)}
                            onCheckedChange={(checked) => onParameterChange('badsum', checked)}
                          />
                          <Label htmlFor="badsum" className="text-xs">Bad checksum (--badsum)</Label>
                        </div>
                      </div>
                    </div>

                    {/* Decoys & Spoofing */}
                    <div className="space-y-3">
                      <Label className="text-sm font-medium">Decoys & Spoofing</Label>
                      <div className="grid gap-3 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label className="text-xs">Decoys (-D)</Label>
                          <Select value={String(parameters.decoy_mode || 'custom')} onValueChange={(value) => {
                            if (value === 'random') {
                              onParameterChange('decoys', 'RND:10');
                            } else if (value === 'me') {
                              onParameterChange('decoys', 'ME');
                            }
                            onParameterChange('decoy_mode', value);
                          }}>
                            <SelectTrigger className="h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="custom">Custom</SelectItem>
                              <SelectItem value="random">Random (RND:10)</SelectItem>
                              <SelectItem value="me">Use ME only</SelectItem>
                            </SelectContent>
                          </Select>
                          {parameters.decoy_mode === 'custom' && (
                            <Input 
                              className="h-8" 
                              value={String(parameters.decoys || '')} 
                              onChange={(e) => onParameterChange('decoys', e.target.value)} 
                              placeholder="RND:5,10.0.0.5,ME" 
                            />
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs">Spoof IP (-S)</Label>
                          <Input 
                            className="h-8"
                            value={String(parameters.spoof_ip || '')} 
                            onChange={(e) => onParameterChange('spoof_ip', e.target.value)} 
                            placeholder="10.0.0.10" 
                          />
                        </div>
                      </div>
                    </div>

                    {/* MAC Address Spoofing */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">MAC Address Spoofing</Label>
                      <div className="grid gap-3 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label className="text-xs">Spoof MAC (--spoof-mac)</Label>
                          <Select value={String(parameters.mac_vendor || 'custom')} onValueChange={(value) => {
                            const vendorMacs: Record<string, string> = {
                              'cisco': '00:1B:0D:63:C2:26',
                              'dell': '00:14:22:01:23:45', 
                              'hp': '00:1F:29:00:00:00',
                              'apple': '00:16:CB:00:00:00',
                              'vmware': '00:50:56:00:00:00'
                            };
                            if (vendorMacs[value]) {
                              onParameterChange('spoof_mac', vendorMacs[value]);
                            }
                            onParameterChange('mac_vendor', value);
                          }}>
                            <SelectTrigger className="h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="custom">Custom</SelectItem>
                              <SelectItem value="cisco">Cisco</SelectItem>
                              <SelectItem value="dell">Dell</SelectItem>
                              <SelectItem value="hp">HP</SelectItem>
                              <SelectItem value="apple">Apple</SelectItem>
                              <SelectItem value="vmware">VMware</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs">MAC Address</Label>
                          <Input 
                            className="h-8"
                            value={String(parameters.spoof_mac || '')} 
                            onChange={(e) => onParameterChange('spoof_mac', e.target.value)} 
                            placeholder="00:11:22:33:44:55" 
                          />
                        </div>
                      </div>
                    </div>

                    {/* Packet Manipulation */}
                    <div className="space-y-3">
                      <Label className="text-sm font-medium">Packet Manipulation</Label>
                      <div className="grid gap-3 md:grid-cols-3">
                        <div className="space-y-2">
                          <Label className="text-xs">Data Length (--data-length)</Label>
                          <Input 
                            className="h-8"
                            type="number"
                            value={String(parameters.data_length || '')} 
                            onChange={(e) => onParameterChange('data_length', e.target.value)} 
                            placeholder="25" 
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs">Source Port (--source-port)</Label>
                          <Input 
                            className="h-8"
                            type="number"
                            value={String(parameters.source_port || '')} 
                            onChange={(e) => onParameterChange('source_port', e.target.value)} 
                            placeholder="53" 
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs">TTL (--ttl)</Label>
                          <Input 
                            className="h-8"
                            type="number"
                            value={String(parameters.ttl || '')} 
                            onChange={(e) => onParameterChange('ttl', e.target.value)} 
                            placeholder="64" 
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <Alert>
                    <ShieldCheck className="h-4 w-4" />
                    <AlertDescription>
                      Enable lab mode on the engagement to configure decoys, spoofing, fragmentation, and other evasion techniques.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Additional Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Additional Options
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Additional Flags</Label>
            <Textarea
              rows={2}
              placeholder="--reason --open --max-hostgroup 50"
              value={String(parameters.additional_flags || '')}
              onChange={(e) => onParameterChange('additional_flags', e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Command Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Command Preview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg bg-muted p-3 font-mono text-sm overflow-x-auto">
            {commandPreview}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
