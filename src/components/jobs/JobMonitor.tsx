import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useJobs, useJobControl, useJobLogsSSE } from "@/hooks/useJobs";
import { useFindings } from "@/hooks/useFindings";
import { useArtifacts } from "@/hooks/useArtifacts";
import { JobQueue } from "./JobQueue";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { 
  Terminal,
  Download,
  Pause,
  Play,
  Square,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  Eye,
  ExternalLink,
  List,
  Activity,
  Target,
  Minimize2
} from "lucide-react";
import { useState, useEffect } from "react";

interface JobMonitorProps {
  onClose?: () => void;
  selectedJobId?: string;
}

// Default empty logs when no job is selected
const defaultLogs: string[] = [];

const getSeverityBadge = (severity: string) => {
  const variants = {
    low: "bg-info/10 text-info border-info/20",
    medium: "bg-warning/10 text-warning border-warning/20",
    high: "bg-destructive/10 text-destructive border-destructive/20", 
    critical: "bg-destructive text-destructive-foreground"
  };

  return (
    <Badge variant="outline" className={variants[severity as keyof typeof variants]}>
      {severity.toUpperCase()}
    </Badge>
  );
};

export function JobMonitor({ onClose, selectedJobId }: JobMonitorProps) {
  const [activeTab, setActiveTab] = useState<"queue" | "logs" | "findings" | "artifacts">("queue");
  const [selectedJob, setSelectedJob] = useState<string | null>(selectedJobId || null);
  // Poll more aggressively when viewing a job monitor (every 500ms)
  const { data: jobs } = useJobs({ refetchInterval: 500 });
  const { data: findings = [] } = useFindings(selectedJob);
  const { data: artifacts = [] } = useArtifacts(selectedJob);
  const { toast } = useToast();
  const { pauseJob, resumeJob, killJob, isPausing, isResuming, isKilling } = useJobControl();
  
  const job = jobs?.find(j => j.id === selectedJob);
  
  // Use SSE for real-time logs if job is running and runner URL is configured
  const runnerUrl = import.meta.env.VITE_RUNNER_URL as string | undefined;
  const useSSE = runnerUrl && job && (job.status === 'running' || job.status === 'queued');
  
  // Add defensive check for null/undefined job
  const { logs: sseLogs, status: sseStatus, progress: sseProgress, isConnected } = useJobLogsSSE(
    useSSE ? selectedJob : null,
    Boolean(useSSE)
  );
  
  // Update selected job when prop changes
  useEffect(() => {
    if (selectedJobId) {
      setSelectedJob(selectedJobId);
    }
  }, [selectedJobId]);
  
  useEffect(() => {
    if (job && (job.status === 'running' || job.status === 'queued')) {
      setActiveTab('logs');
    }
  }, [job]);
  
  // Use SSE logs if available, otherwise fall back to database logs
  const logs = useSSE && sseLogs.length > 0 
    ? sseLogs 
    : job?.logs 
      ? (typeof job.logs === 'string' ? job.logs.split('\n') : (Array.isArray(job.logs) ? job.logs : [])) 
      : defaultLogs;
  
  // Use SSE status/progress if available
  const displayStatus = useSSE && sseStatus ? sseStatus : job?.status;
  
  // Calculate progress: use SSE if available, otherwise use database progress
  // Only use real progress from database/SSE, no time-based fallback
  const displayProgress = useSSE && sseProgress !== undefined 
    ? sseProgress 
    : job?.progress !== undefined && job.progress !== null
      ? job.progress
      : 0;

  // Auto-scroll logs to bottom when new logs arrive (for running jobs)
  useEffect(() => {
    if ((displayStatus === 'running' || displayStatus === 'queued') && activeTab === 'logs') {
      const scrollArea = document.getElementById('logs-scroll-area');
      if (scrollArea) {
        // Use setTimeout to ensure DOM is updated
        setTimeout(() => {
          scrollArea.scrollTop = scrollArea.scrollHeight;
        }, 100);
      }
    }
  }, [logs.length, displayStatus, activeTab]);

  return (
    <div className="space-y-6">
      {/* Header removed - now handled by Dialog */}

      {/* Job Header - Only show if a job is selected */}
      {job && (
        <Card className="border-l-4 border-l-primary">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <CardTitle className="text-2xl">{job.name}</CardTitle>
                  <Badge 
                    variant={displayStatus === "running" ? "default" : "outline"}
                    className={cn(
                      displayStatus === "running" && "bg-success/10 text-success border-success/20",
                      displayStatus === "completed" && "bg-success/10 text-success border-success/20",
                      displayStatus === "failed" && "bg-destructive/10 text-destructive border-destructive/20",
                      displayStatus === "paused" && "bg-warning/10 text-warning border-warning/20"
                    )}
                  >
                    {displayStatus === "running" && <Clock className="h-3 w-3 mr-1 animate-pulse" />}
                    {useSSE && isConnected && <div className="h-2 w-2 rounded-full bg-success mr-1 animate-pulse" />}
                    {displayStatus ? displayStatus.charAt(0).toUpperCase() + displayStatus.slice(1) : 'Unknown'}
                  </Badge>
                </div>
                
                {/* Job Details Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Tool</p>
                    <p className="text-sm font-medium flex items-center gap-1">
                      <Activity className="h-3 w-3" />
                      {job.tool}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Target</p>
                    <p className="text-sm font-medium flex items-center gap-1 font-mono">
                      <Target className="h-3 w-3" />
                      {job.target}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Started</p>
                    <p className="text-sm font-medium">
                      {job.started_at ? new Date(job.started_at).toLocaleString() : "Not started"}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Job ID</p>
                    <p className="text-xs font-mono text-muted-foreground truncate">{job.id}</p>
                  </div>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Progress Section */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground font-medium">Execution Progress</span>
                  <span className="font-bold text-lg">{displayProgress}%</span>
                </div>
                <Progress 
                  value={displayProgress} 
                  className={cn(
                    "h-3",
                    displayStatus === "running" && "animate-pulse"
                  )} 
                />
                {displayStatus === "running" && (
                  <div className="flex items-center gap-2 text-xs text-primary font-medium">
                    <div className="flex gap-1">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse"></div>
                      <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                      <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                    <span>Live scanning in progress...</span>
                  </div>
                )}
              </div>
              
              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t">
                {displayStatus === "running" && (
                  <>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => {
                        pauseJob(job.id, {
                          onSuccess: () => {
                            toast({
                              title: "Job Paused",
                              description: `Job "${job.name}" has been paused successfully.`,
                            });
                          },
                          onError: (error: Error) => {
                            toast({
                              title: "Failed to Pause Job",
                              description: error.message || "An error occurred while pausing the job.",
                              variant: "destructive",
                            });
                          },
                        });
                      }}
                      disabled={isPausing}
                      className="flex-1"
                    >
                      <Pause className="h-4 w-4 mr-2" />
                      {isPausing ? "Pausing..." : "Pause Job"}
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="sm" disabled={isKilling} className="flex-1">
                          <Square className="h-4 w-4 mr-2" />
                          {isKilling ? "Stopping..." : "Stop Job"}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Stop Job?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to stop this job? This action cannot be undone and the job will be terminated immediately.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => {
                              killJob(job.id, {
                                onSuccess: () => {
                                  toast({
                                    title: "Job Stopped",
                                    description: `Job "${job.name}" has been stopped successfully.`,
                                  });
                                },
                                onError: (error: Error) => {
                                  toast({
                                    title: "Failed to Stop Job",
                                    description: error.message || "An error occurred while stopping the job.",
                                    variant: "destructive",
                                  });
                                },
                              });
                            }}
                          >
                            Stop Job
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </>
                )}
                {displayStatus === "paused" && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => {
                      resumeJob(job.id, {
                        onSuccess: () => {
                          toast({
                            title: "Job Resumed",
                            description: `Job "${job.name}" has been resumed successfully.`,
                          });
                        },
                        onError: (error: Error) => {
                          toast({
                            title: "Failed to Resume Job",
                            description: error.message || "An error occurred while resuming the job.",
                            variant: "destructive",
                          });
                        },
                      });
                    }}
                    disabled={isResuming}
                    className="flex-1"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    {isResuming ? "Resuming..." : "Resume Job"}
                  </Button>
                )}
                {displayStatus === "queued" && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm" disabled={isKilling} className="flex-1">
                        <Square className="h-4 w-4 mr-2" />
                        {isKilling ? "Cancelling..." : "Cancel Job"}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Cancel Job?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to cancel this queued job? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>No, Keep It</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => {
                            killJob(job.id, {
                              onSuccess: () => {
                                toast({
                                  title: "Job Cancelled",
                                  description: `Job "${job.name}" has been cancelled successfully.`,
                                });
                              },
                              onError: (error: Error) => {
                                toast({
                                  title: "Failed to Cancel Job",
                                  description: error.message || "An error occurred while cancelling the job.",
                                  variant: "destructive",
                                });
                              },
                            });
                          }}
                        >
                          Yes, Cancel Job
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
                <Button 
                  variant="secondary" 
                  size="sm"
                  onClick={() => {
                    setSelectedJob(null);
                    setActiveTab('queue');
                    toast({
                      title: "Running in background",
                      description: `Job "${job.name}" will keep running. Check the Jobs page anytime to monitor progress.`,
                    });
                    onClose?.();
                  }}
                >
                  <Minimize2 className="h-4 w-4 mr-2" />
                  Run in Background
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    const url = `/jobs?job=${job.id}`;
                    window.open(url, '_blank', 'noopener,noreferrer');
                  }}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  New Tab
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab Navigation */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "queue" | "logs" | "findings" | "artifacts")}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="queue" className="flex items-center gap-2">
            <List className="h-4 w-4" />
            Job Queue
          </TabsTrigger>
          <TabsTrigger value="logs" className="flex items-center gap-2" disabled={!job}>
            <Terminal className="h-4 w-4" />
            Live Logs
          </TabsTrigger>
          <TabsTrigger value="findings" className="flex items-center gap-2" disabled={!job}>
            <Eye className="h-4 w-4" />
            Findings ({findings?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="artifacts" className="flex items-center gap-2" disabled={!job}>
            <FileText className="h-4 w-4" />
            Artifacts ({artifacts?.length || 0})
          </TabsTrigger>
        </TabsList>

        {/* Tab Content */}
        <TabsContent value="queue" className="mt-6">
          <JobQueue onJobSelect={setSelectedJob} />
        </TabsContent>

        <TabsContent value="logs" className="mt-6">
          <Card>
            <CardContent className="p-0">
              {(displayStatus === "running" || (useSSE && isConnected)) && (
                <div className="flex items-center gap-2 text-primary font-medium p-3 border-b bg-primary/5">
                  <div className="flex gap-1">
                    <div className="h-2 w-2 rounded-full bg-primary animate-pulse"></div>
                    <div className="h-2 w-2 rounded-full bg-primary animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                    <div className="h-2 w-2 rounded-full bg-primary animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                  <span className="text-sm">
                    {useSSE && isConnected ? "🔴 Live streaming logs..." : "⚡ Scanning in progress..."}
                  </span>
                  {useSSE && isConnected && (
                    <Badge variant="outline" className="text-xs border-success text-success">
                      SSE Connected
                    </Badge>
                  )}
                </div>
              )}
              <div className="h-[500px] border-t bg-slate-950/50">
                <ScrollArea className="h-full" id="logs-scroll-area">
                  <div className="font-mono text-xs space-y-0.5 p-4" id="logs-container">
                    {logs.length > 0 ? (
                      logs.map((log, index) => {
                        // Color code log lines based on content
                        const isError = log.toLowerCase().includes('error') || log.toLowerCase().includes('failed');
                        const isWarning = log.toLowerCase().includes('warning') || log.toLowerCase().includes('warn');
                        const isSuccess = log.toLowerCase().includes('success') || log.toLowerCase().includes('completed');
                        const isInfo = log.toLowerCase().includes('info') || log.toLowerCase().includes('scanning');
                        
                        return (
                          <div 
                            key={index} 
                            className={cn(
                              "text-foreground/90 hover:bg-muted/30 px-3 py-1.5 rounded transition-colors",
                              isError && "text-destructive",
                              isWarning && "text-warning",
                              isSuccess && "text-success",
                              isInfo && "text-primary"
                            )}
                          >
                            <span className="text-muted-foreground/50 mr-2 select-none">
                              {String(index + 1).padStart(4, '0')}
                            </span>
                            {log}
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center text-muted-foreground py-12">
                        <Terminal className="h-16 w-16 mx-auto mb-4 opacity-30" />
                        <p className="text-base font-medium mb-2">No logs available yet</p>
                        {job?.status === "running" || job?.status === "queued" ? (
                          <p className="text-sm mt-2">Logs will appear here as the job executes...</p>
                        ) : null}
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="findings" className="mt-6">
          <Card>
            <CardContent className="p-4">
              {findings && findings.length > 0 ? (
                <div className="space-y-4">
                  {findings.map((finding) => (
                    <Card key={finding.id} className="border-l-4 border-l-primary">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold">{finding.title}</h4>
                            {getSeverityBadge(finding.severity)}
                          </div>
                          <Button variant="ghost" size="icon-sm">
                            <ExternalLink className="h-3 w-3" />
                          </Button>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {finding.description || 'No description available'}
                        </p>
                        {finding.recommended_fix && (
                          <div className="mt-2 p-2 bg-muted rounded text-sm">
                            <strong>Recommended Fix:</strong> {finding.recommended_fix}
                          </div>
                        )}
                        <div className="flex flex-wrap gap-2 mt-2 text-xs text-muted-foreground">
                          {finding.cwe && <Badge variant="outline">CWE: {finding.cwe}</Badge>}
                          {finding.mitre_attack && <Badge variant="outline">MITRE: {finding.mitre_attack}</Badge>}
                          {finding.owasp && <Badge variant="outline">OWASP: {finding.owasp}</Badge>}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12">
                  <Eye className="h-12 w-12 text-muted-foreground/40 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No findings yet</h3>
                  <p className="text-sm text-muted-foreground text-center max-w-md">
                    {job?.status === 'running' || job?.status === 'queued'
                      ? 'Findings will appear here as the job executes.'
                      : 'No security findings were detected for this job.'}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="artifacts" className="mt-6">
          <Card>
            <CardContent className="p-4">
              {artifacts && artifacts.length > 0 ? (
                <div className="space-y-4">
                  {artifacts.map((artifact) => (
                    <div 
                      key={artifact.id}
                      className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/20 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <div className="font-medium flex items-center gap-2">
                            {artifact.url ? (
                              <a href={artifact.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                                {artifact.name}
                              </a>
                            ) : (
                              <span>{artifact.name}</span>
                            )}
                            {artifact.mime_type && (
                              <Badge variant="outline" className="text-xs">
                                {artifact.mime_type.replace('application/', '').replace('text/', '')}
                              </Badge>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {artifact.mime_type || 'file'} 
                            {artifact.size_bytes ? ` • ${(artifact.size_bytes / 1024).toFixed(2)} KB` : ''}
                            {artifact.hash_sha256 ? ` • ${artifact.hash_sha256.substring(0, 16)}...` : ''}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {artifact.url && (
                          <Button variant="outline" size="sm" asChild>
                            <a href={artifact.url} target="_blank" rel="noreferrer" aria-label={`Open ${artifact.name}`}>
                              <ExternalLink className="h-3 w-3 mr-2" />
                              Open
                            </a>
                          </Button>
                        )}
                        {artifact.url && (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => {
                              const link = document.createElement('a');
                              link.href = artifact.url!;
                              link.download = artifact.name;
                              link.click();
                            }}
                            aria-label={`Download ${artifact.name}`}
                          >
                            <Download className="h-3 w-3 mr-2" />
                            Download
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12">
                  <FileText className="h-12 w-12 text-muted-foreground/40 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No artifacts yet</h3>
                  <p className="text-sm text-muted-foreground text-center max-w-md">
                    {job?.status === 'running' || job?.status === 'queued'
                      ? 'Artifacts from this job will appear here as the execution progresses.'
                      : 'No artifacts were generated for this job.'}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
