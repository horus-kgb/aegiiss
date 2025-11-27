import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { JobMonitor } from "@/components/jobs/JobMonitor";
import { useState, useMemo, useCallback, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Play, Pause, Square, Search, Filter, Activity, Clock, CheckCircle, AlertTriangle, Target } from "lucide-react";
import { useJobs, useJobControl } from "@/hooks/useJobs";
import { useToast } from "@/hooks/use-toast";
import { useSidebar } from "@/hooks/useSidebar";

const Jobs = () => {
  const { sidebarCollapsed, mobileMenuOpen, setMobileMenuOpen, handleMenuToggle } = useSidebar();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedJobId = searchParams.get('job');
  const { data: jobs, isLoading } = useJobs();
  const { toast } = useToast();
  const { pauseJob, resumeJob, killJob, isPausing, isResuming, isKilling } = useJobControl();

  const filteredJobs = useMemo(() => {
    if (!jobs) return [];
    const lowerSearch = searchQuery.toLowerCase();
    return jobs.filter(job => {
      const matchesSearch = job.name.toLowerCase().includes(lowerSearch) ||
                           job.tool.toLowerCase().includes(lowerSearch) ||
                           job.target.toLowerCase().includes(lowerSearch);
      const matchesStatus = selectedStatus === "all" || job.status === selectedStatus;
      return matchesSearch && matchesStatus;
    });
  }, [jobs, searchQuery, selectedStatus]);

  const getStatusBadge = useCallback((status: string) => {
    const variants = {
      'queued': 'secondary',
      'running': 'default',
      'completed': 'success',
      'failed': 'destructive',
      'cancelled': 'outline'
    } as const;
    
    return (
      <Badge variant={variants[status as keyof typeof variants] || 'secondary'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  }, []);

  const stats = useMemo(() => {
    if (!jobs) return { queued: 0, running: 0, completed: 0, failed: 0 };
    
    return jobs.reduce((acc, job) => {
      acc[job.status as keyof typeof acc] = (acc[job.status as keyof typeof acc] || 0) + 1;
      return acc;
    }, { queued: 0, running: 0, completed: 0, failed: 0 });
  }, [jobs]);

  return (
    <div className="flex h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className={cn(
        "hidden lg:flex transition-all duration-300",
        sidebarCollapsed ? "w-16" : "w-64"
      )}>
        <Sidebar />
      </aside>

      {/* Mobile Sidebar */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-64 p-0 bg-sidebar border-sidebar-border">
          <Sidebar />
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onMenuToggle={handleMenuToggle} />
        
        {/* Main Content Area */}
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto p-6">
            {/* Page Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Job Management</h1>
                <p className="text-muted-foreground">Monitor and manage security tool executions</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="gap-2">
                  <Pause className="h-4 w-4" />
                  Pause All
                </Button>
                <Button variant="destructive" className="gap-2">
                  <Square className="h-4 w-4" />
                  Stop All
                </Button>
              </div>
            </div>

            {/* Job Stats - Enhanced */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card className="border-l-4 border-l-muted hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">Queued</p>
                      <p className="text-3xl font-bold text-foreground">{stats.queued}</p>
                    </div>
                    <div className="h-12 w-12 rounded-full bg-muted/20 flex items-center justify-center">
                      <Clock className="h-6 w-6 text-muted-foreground" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-l-4 border-l-primary hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">Running</p>
                      <p className="text-3xl font-bold text-primary">{stats.running}</p>
                    </div>
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <Activity className="h-6 w-6 text-primary animate-pulse" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-l-4 border-l-success hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">Completed</p>
                      <p className="text-3xl font-bold text-success">{stats.completed}</p>
                    </div>
                    <div className="h-12 w-12 rounded-full bg-success/10 flex items-center justify-center">
                      <CheckCircle className="h-6 w-6 text-success" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-l-4 border-l-destructive hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">Failed</p>
                      <p className="text-3xl font-bold text-destructive">{stats.failed}</p>
                    </div>
                    <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
                      <AlertTriangle className="h-6 w-6 text-destructive" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Search and Filters */}
            <div className="flex items-center gap-4 mb-6">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search jobs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 border border-input bg-background rounded-md text-sm"
              >
                <option value="all">All Status</option>
                <option value="queued">Queued</option>
                <option value="running">Running</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            {/* Jobs List */}
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <Card key={i}>
                    <CardHeader>
                      <Skeleton className="h-6 w-1/3 mb-2" />
                      <div className="flex gap-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-36" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Skeleton className="h-3 w-full mb-3" />
                      <div className="flex gap-4">
                        <Skeleton className="h-3 w-32" />
                        <Skeleton className="h-3 w-32" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredJobs.length > 0 ? (
              <div className="space-y-4">
                {filteredJobs.map((job) => (
                  <Card 
                    key={job.id} 
                    className={cn(
                      "hover:shadow-lg transition-all cursor-pointer border-l-4",
                      job.status === "running" && "border-l-primary bg-primary/5",
                      job.status === "queued" && "border-l-muted",
                      job.status === "completed" && "border-l-success",
                      job.status === "failed" && "border-l-destructive",
                      job.status === "paused" && "border-l-warning"
                    )}
                    onClick={() => {
                      setSearchParams({ job: job.id });
                    }}
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <CardTitle className="text-lg">{job.name}</CardTitle>
                            {job.status === "running" && (
                              <div className="flex items-center gap-1 text-primary text-xs font-medium">
                                <div className="h-2 w-2 rounded-full bg-primary animate-pulse"></div>
                                <span>Scanning...</span>
                              </div>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground flex items-center gap-4 flex-wrap">
                            <span className="flex items-center gap-1 text-muted-foreground">
                              <Activity className="h-3 w-3" />
                              {job.tool}
                            </span>
                            <span className="flex items-center gap-1 text-muted-foreground">
                              <Target className="h-3 w-3" />
                              {job.target}
                            </span>
                            <span>
                              <Badge variant="outline" className="text-xs">
                              {job.category}
                              </Badge>
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {getStatusBadge(job.status)}
                          <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                            {job.status === "paused" && (
                              <Button 
                                size="sm" 
                                variant="ghost" 
                                onClick={() => {
                                  resumeJob(job.id, {
                                    onSuccess: () => {
                                      toast({
                                        title: "Job Resumed",
                                        description: `Job "${job.name}" has been resumed.`,
                                      });
                                    },
                                    onError: (error: Error) => {
                                      toast({
                                        title: "Failed to Resume",
                                        description: error.message || "Could not resume the job.",
                                        variant: "destructive",
                                      });
                                    },
                                  });
                                }}
                                disabled={isResuming}
                                title="Resume job"
                              >
                                <Play className="h-4 w-4" />
                              </Button>
                            )}
                            {job.status === "running" && (
                              <Button 
                                size="sm" 
                                variant="ghost" 
                                onClick={() => {
                                  pauseJob(job.id, {
                                    onSuccess: () => {
                                      toast({
                                        title: "Job Paused",
                                        description: `Job "${job.name}" has been paused.`,
                                      });
                                    },
                                    onError: (error: Error) => {
                                      toast({
                                        title: "Failed to Pause",
                                        description: error.message || "Could not pause the job.",
                                        variant: "destructive",
                                      });
                                    },
                                  });
                                }}
                                disabled={isPausing}
                                title="Pause job"
                              >
                                <Pause className="h-4 w-4" />
                              </Button>
                            )}
                            {(job.status === "running" || job.status === "queued" || job.status === "paused") && (
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button 
                                    size="sm" 
                                    variant="ghost" 
                                    disabled={isKilling}
                                    title={job.status === "queued" ? "Cancel job" : "Stop job"}
                                  >
                                    <Square className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>
                                      {job.status === "queued" ? "Cancel Job?" : "Stop Job?"}
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      {job.status === "queued" 
                                        ? `Are you sure you want to cancel "${job.name}"? This action cannot be undone.`
                                        : `Are you sure you want to stop "${job.name}"? This will terminate the job immediately.`}
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => {
                                        killJob(job.id, {
                                          onSuccess: () => {
                                            toast({
                                              title: job.status === "queued" ? "Job Cancelled" : "Job Stopped",
                                              description: `Job "${job.name}" has been ${job.status === "queued" ? "cancelled" : "stopped"}.`,
                                            });
                                          },
                                          onError: (error: Error) => {
                                            toast({
                                              title: "Operation Failed",
                                              description: error.message || "Could not complete the operation.",
                                              variant: "destructive",
                                            });
                                          },
                                        });
                                      }}
                                    >
                                      {job.status === "queued" ? "Yes, Cancel" : "Yes, Stop"}
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {job.status === "running" && (
                          <div className="flex items-center gap-2 text-xs text-primary font-medium mb-2">
                            <div className="flex gap-1">
                              <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse"></div>
                              <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                              <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                            </div>
                            <span>Live scanning in progress...</span>
                          </div>
                        )}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="font-medium">Progress</span>
                            <span className="font-bold">{job.progress}%</span>
                          </div>
                          <Progress 
                            value={job.progress} 
                            className={cn(
                              "h-2.5",
                              job.status === "running" && "animate-pulse"
                            )} 
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                          <div className="text-xs">
                            <span className="text-muted-foreground block mb-1">Started</span>
                            <span className="font-medium">
                              {job.started_at ? new Date(job.started_at).toLocaleString() : 'Not started'}
                            </span>
                          </div>
                          <div className="text-xs">
                            <span className="text-muted-foreground block mb-1">Completed</span>
                            <span className="font-medium">
                              {job.completed_at ? new Date(job.completed_at).toLocaleString() : 'In progress'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <Activity className="h-16 w-16 text-muted-foreground/40 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {searchQuery ? 'No jobs found' : 'No jobs yet'}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-6 max-w-md text-center">
                    {searchQuery 
                      ? 'Try adjusting your search or filter criteria to find what you\'re looking for.'
                      : 'Get started by running your first security tool from the Offensive or Defensive tools section.'}
                  </p>
                  {!searchQuery && (
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => window.location.href = '/offensive'}>
                        Go to Offensive Tools
                      </Button>
                      <Button variant="outline" onClick={() => window.location.href = '/defensive'}>
                        Go to Defensive Tools
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>

      {/* Job Monitor Dialog - Opens when a job is selected */}
      <Dialog 
        open={!!selectedJobId} 
        onOpenChange={(open) => {
          if (!open) {
            setSearchParams({});
          }
        }}
      >
        <DialogContent className="max-w-7xl max-h-[90vh] overflow-hidden flex flex-col p-0">
          <DialogHeader className="px-6 pt-6 pb-4 border-b">
            <DialogTitle className="text-2xl font-bold flex items-center gap-2">
              <Activity className="h-6 w-6" />
              Job Monitor
            </DialogTitle>
            <DialogDescription className="sr-only">
              Real-time logs, findings, and artifacts for the selected job.
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-auto px-6 py-4">
            <JobMonitor 
              selectedJobId={selectedJobId || undefined} 
              onClose={() => setSearchParams({})}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Jobs;