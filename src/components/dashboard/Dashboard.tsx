import { MetricsCard } from "./MetricsCard";
import { RecentActivity } from "./RecentActivity";
import { ActiveJobs } from "./ActiveJobs";
import { ProjectCard } from "../projects/ProjectCard";
import { CreateProjectDialog } from "../projects/CreateProjectDialog";
import { useJobs, useCreateJob } from "@/hooks/useJobs";
import { useProjects, useEngagements } from "@/hooks/useProjects";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Folder,
  Play,
  CheckCircle,
  AlertTriangle,
  Activity,
  Target, 
  Shield, 
  TrendingUp,
  Eye,
  Zap,
  Database,
  Clock,
  CheckCircle2,
  BarChart3,
  Globe,
  Server,
  Users
} from "lucide-react";
import { ProgressRing } from "@/components/charts/ProgressRing";
import { useState } from "react";
import { ToolExecutionDialog } from "@/components/tools/ToolExecutionDialog";

export function Dashboard() {
  const { data: jobs = [] } = useJobs();
  const { data: projects = [] } = useProjects();
  const { data: engagements = [] } = useEngagements();
  const createJob = useCreateJob();
  const { toast } = useToast();
  const [toolDialogOpen, setToolDialogOpen] = useState(false);
  const [selectedTool, setSelectedTool] = useState<{
    name: string;
    description: string;
    icon: any;
    category: string;
    version: string;
    status: string;
  } | null>(null);

  const getActiveEngagementId = () => {
    const active = engagements.find(e => e.status === 'active');
    return active?.id;
  };

  const openToolDialog = (toolKey: 'nmap' | 'nuclei' | 'zeek' | 'workflow') => {
    const key = toolKey.toLowerCase();
    const tool =
      key === 'nmap' ? { name: 'Nmap', description: 'Network scanner', icon: Target, category: 'offensive', version: '7.x', status: 'ready' } :
      key === 'nuclei' ? { name: 'Nuclei', description: 'Web scanner', icon: Globe, category: 'offensive', version: '3.x', status: 'ready' } :
      key === 'zeek' ? { name: 'Zeek', description: 'Network monitoring', icon: Shield, category: 'defensive', version: '5.x', status: 'ready' } :
      { name: 'Workflow', description: 'Automated workflow', icon: Activity, category: 'orchestration', version: '1.0', status: 'ready' };
    setSelectedTool(tool as any);
    setToolDialogOpen(true);
  };

  const runQuickAction = async (tool: string, target: string, name: string, parameters: Record<string, unknown> = {}) => {
    const engagementId = getActiveEngagementId();
    if (!engagementId) {
      toast({
        title: 'No Active Engagement',
        description: 'Create an engagement and set it to Active before running tools.',
        variant: 'destructive'
      });
      return;
    }
    try {
      // Always ensure the job is visible in the DB first
      await createJob.mutateAsync({
        jobData: {
          engagement_id: engagementId,
          name,
          tool,
          category: tool === 'zeek' ? 'defensive' : 'offensive',
          target,
          parameters,
          status: 'queued',
          progress: 0,
          started_at: null,
          completed_at: null,
          logs: null,
          artifacts: [],
        } as any,
        options: { background: false, notifyRunner: true },
      });

      // Best-effort notify runner API; fallback already handled in hook if configured
      const runnerUrl = import.meta.env.VITE_RUNNER_URL as string | undefined;
      if (runnerUrl) {
        try {
          const resp = await fetch(`${runnerUrl.replace(/\/$/, '')}/api/tools/${tool.toLowerCase()}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ engagementId, target, flags: parameters['flags'] || parameters['additionalFlags'], parameters, name })
          });
          if (!resp.ok) {
            // Non-fatal; job is already queued in DB
          }
        } catch {}
      }
      toast({ title: `${tool} started`, description: `${name} is queued` });
    } catch (e) {
      console.error(e);
      toast({ title: 'Failed to start job', description: e instanceof Error ? e.message : 'Unknown error', variant: 'destructive' });
    }
  };

  const runningJobs = jobs.filter(job => job.status === 'running');
  const completedJobs = jobs.filter(job => job.status === 'completed');
  const activeEngagements = engagements.filter(eng => eng.status === 'active');
  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gradient mb-2">Welcome to Aegis</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Your unified cybersecurity platform for offensive testing, defensive monitoring, and automated workflows.
          </p>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <Button variant="default" className="gap-2 transition-all hover:scale-105">
            <Zap className="h-4 w-4" />
            <span className="hidden sm:inline">Quick Scan</span>
            <span className="sm:hidden">Scan</span>
          </Button>
          <Button variant="outline" className="gap-2 transition-all hover:scale-105">
            <BarChart3 className="h-4 w-4" />
            <span className="hidden sm:inline">Generate Report</span>
            <span className="sm:hidden">Report</span>
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <MetricsCard
          title="Active Jobs"
          value={runningJobs.length}
          change={{ value: `+${runningJobs.length}`, trend: "up" }}
          icon={Play}
        />
        <MetricsCard
          title="Completed Scans"
          value={completedJobs.length}
          change={{ value: `+${completedJobs.length}`, trend: "up" }}
          icon={CheckCircle}
        />
        <MetricsCard
          title="Active Engagements"
          value={activeEngagements.length}
          change={{ value: `+${activeEngagements.length}`, trend: "up" }}
          icon={AlertTriangle}
        />
        <MetricsCard
          title="Projects"
          value={projects.length}
          change={{ value: `+${projects.length}`, trend: "up" }}
          icon={Folder}
        />
      </div>

      {/* Security Status Overview (removed demo content) */}
      {/* <div className="grid gap-6 md:grid-cols-3">
        <Card className="cyber-grid transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-glow)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-destructive" />
              Offensive Operations
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Running Scans</span>
              <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20">
                8 Active
              </Badge>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Network Discovery</span>
                <span className="text-success">Complete</span>
              </div>
              <Progress value={100} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Vulnerability Assessment</span>
                <span className="text-warning">In Progress</span>
              </div>
              <Progress value={64} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Exploitation Testing</span>
                <span className="text-muted-foreground">Queued</span>
              </div>
              <Progress value={0} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card className="cyber-grid transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-glow)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-success" />
              Defensive Monitoring
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Sensors Status</span>
              <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                All Online
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-success animate-pulse-glow"></div>
                <span>Suricata IDS</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-success animate-pulse-glow"></div>
                <span>Zeek NSM</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-success animate-pulse-glow"></div>
                <span>SIEM Platform</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-warning animate-pulse"></div>
                <span>Honeypots</span>
              </div>
            </div>
            <div className="pt-2">
              <Button variant="outline" size="sm" className="w-full">
                <BarChart3 className="h-3 w-3 mr-2" />
                View Dashboards
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="cyber-grid transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-glow)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-primary" />
              System Health
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4 place-items-center">
              <ProgressRing value={23} label="CPU" colorClassName="text-info" />
              <ProgressRing value={45} label="Memory" colorClassName="text-primary" />
              <ProgressRing value={67} label="Storage" colorClassName="text-warning" />
            </div>
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <span className="text-success">All services operational</span>
            </div>
          </CardContent>
        </Card>
      </div> */}

      {/* Projects Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Folder className="h-5 w-5 text-primary" />
              Projects
            </CardTitle>
            <CreateProjectDialog />
          </div>
        </CardHeader>
        <CardContent>
          {projects.length === 0 ? (
            <div className="text-center py-8">
              <Folder className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No projects yet. Create your first project to get started.</p>
            </div>
          ) : (
            <ScrollArea className="h-64">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {projects.slice(0, 6).map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Activity and Jobs */}
      <div className="grid gap-6 lg:grid-cols-2">
        <RecentActivity />
        <ActiveJobs />
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            Quick Actions & Tools
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Button variant="secondary" size="lg" className="h-20 flex-col gap-2" onClick={() => openToolDialog('nmap')}>
              <Target className="h-6 w-6" />
              <div className="text-center">
                <div className="font-semibold">Port Scan</div>
                <div className="text-xs text-muted-foreground">Nmap Discovery</div>
              </div>
            </Button>
            
            <Button variant="secondary" size="lg" className="h-20 flex-col gap-2" onClick={() => openToolDialog('nuclei')}>
              <Globe className="h-6 w-6" />
              <div className="text-center">
                <div className="font-semibold">Web Scan</div>
                <div className="text-xs text-muted-foreground">Nuclei Templates</div>
              </div>
            </Button>
            
            <Button variant="secondary" size="lg" className="h-20 flex-col gap-2" onClick={() => openToolDialog('zeek')}>
              <Shield className="h-6 w-6" />
              <div className="text-center">
                <div className="font-semibold">Monitor Traffic</div>
                <div className="text-xs text-muted-foreground">Start Zeek/Suricata</div>
              </div>
            </Button>
            
            <Button variant="secondary" size="lg" className="h-20 flex-col gap-2" onClick={() => openToolDialog('workflow')}>
              <Activity className="h-6 w-6" />
              <div className="text-center">
                <div className="font-semibold">Run Workflow</div>
                <div className="text-xs text-muted-foreground">Automated Assessment</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
      {selectedTool && (
        <ToolExecutionDialog open={toolDialogOpen} onOpenChange={setToolDialogOpen} tool={selectedTool as any} />
      )}
    </div>
  );
}