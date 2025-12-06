import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Zap, Shield, Ban, Lock, RotateCcw, Activity, AlertTriangle } from "lucide-react";
import { useSidebar } from "@/hooks/useSidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { motion } from "framer-motion";

interface PlaybookCardProps {
  playbook: typeof playbooks[0];
  stats: number;
  onExecute: (details: Record<string, string>) => void;
}

const PlaybookCard = ({ playbook, stats, onExecute }: PlaybookCardProps) => {
  const [formData, setFormData] = useState<Record<string, string>>({});
  const PlaybookIcon = playbook.icon;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ scale: 1.05, y: -4 }}
      className="card-3d"
    >
      <Card className="holographic-card hover:border-primary/40 transition-all duration-300">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2 mb-2">
            <PlaybookIcon className={`h-5 w-5 text-${playbook.color}`} />
            <CardTitle className="text-lg font-semibold">{playbook.name}</CardTitle>
          </div>
          <CardDescription className="text-sm text-muted-foreground">{playbook.description}</CardDescription>
          <Badge variant="outline" className="mt-2 w-fit">
            {stats} executions
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4">
        {playbook.fields.map((field) => (
          <div key={field.name}>
            <label className="text-sm font-medium mb-2 block">{field.label}</label>
            <Input
              value={formData[field.name] || ""}
              onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
              placeholder={field.placeholder}
            />
          </div>
        ))}
          <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
            <Button
              variant={playbook.color === "destructive" ? "destructive" : "default"}
              className="w-full"
              onClick={() => {
                onExecute(formData);
                setFormData({});
              }}
            >
              <Zap className="h-4 w-4 mr-2" />
              Execute Playbook
            </Button>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

const Strike = () => {
  const { sidebarCollapsed, mobileMenuOpen, setMobileMenuOpen, handleMenuToggle } = useSidebar();
  const [playbookIP, setPlaybookIP] = useState("");
  const [playbookReason, setPlaybookReason] = useState("");
  const [executions, setExecutions] = useState<Array<{
    id: string;
    timestamp: string;
    playbook: string;
    success: boolean;
    details: Record<string, any>;
  }>>([]);

  const executePlaybook = (playbook: string, details: Record<string, any>) => {
    const newExecution = {
      id: `exec-${Date.now()}`,
      timestamp: new Date().toISOString(),
      playbook,
      success: true,
      details,
    };
    setExecutions([newExecution, ...executions]);
  };

  const playbooks = [
    {
      id: "ban_ip",
      name: "Ban IP Address",
      icon: Ban,
      description: "Block an IP address from accessing the system",
      color: "destructive",
      fields: [
        { name: "ip", label: "IP Address", placeholder: "192.168.1.100" },
        { name: "reason", label: "Reason", placeholder: "Suspicious activity detected" },
      ],
    },
    {
      id: "quarantine",
      name: "Quarantine Session",
      icon: Lock,
      description: "Isolate a user session for investigation",
      color: "warning",
      fields: [
        { name: "session_id", label: "Session ID", placeholder: "sess_abc123" },
        { name: "reason", label: "Reason", placeholder: "Potential compromise" },
      ],
    },
    {
      id: "honeypot",
      name: "Deploy Honeypot",
      icon: Shield,
      description: "Deploy a honeypot to trap attackers",
      color: "info",
      fields: [
        { name: "ip", label: "Target IP", placeholder: "192.168.1.100" },
        { name: "service", label: "Service", placeholder: "ssh" },
      ],
    },
    {
      id: "lockdown",
      name: "Lockdown API Keys",
      icon: Lock,
      description: "Temporarily disable API keys in a scope",
      color: "warning",
      fields: [
        { name: "scope", label: "Scope", placeholder: "api.read,api.write" },
      ],
    },
    {
      id: "rollback",
      name: "Rollback Actions",
      icon: RotateCcw,
      description: "Reverse previous Strike actions",
      color: "secondary",
      fields: [
        { name: "incident_id", label: "Incident ID", placeholder: "inc-12345" },
      ],
    },
  ];

  const stats = {
    total: executions.length,
    successful: executions.filter(e => e.success).length,
    failed: executions.filter(e => !e.success).length,
    byPlaybook: playbooks.reduce((acc, p) => {
      acc[p.id] = executions.filter(e => e.playbook === p.id).length;
      return acc;
    }, {} as Record<string, number>),
  };

  return (
    <div className="flex h-screen bg-background">
      <aside className={cn("hidden lg:flex transition-all duration-300", sidebarCollapsed ? "w-16" : "w-64")}>
        <Sidebar />
      </aside>
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-64 p-0 bg-sidebar border-sidebar-border">
          <Sidebar />
        </SheetContent>
      </Sheet>
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onMenuToggle={handleMenuToggle} />
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto p-6 max-w-7xl">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="flex items-center justify-between mb-8"
            >
              <div>
                <h1 className="text-3xl font-semibold text-foreground flex items-center gap-3 mb-2">
                  <Zap className="h-8 w-8 text-warning pulse-glow" />
                  <span className="terminal-text">AEGIS Strike</span>
                </h1>
                <p className="text-sm text-muted-foreground">Active defense automation engine - Automated response playbooks</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="mb-8"
            >
              <Alert className="border-warning/20 bg-warning/5 backdrop-blur-sm">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle className="font-semibold">Active Defense</AlertTitle>
                <AlertDescription className="text-sm">
                  Strike playbooks execute automated defensive actions. Use with caution - actions may impact system availability.
                </AlertDescription>
              </Alert>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
            >
              <motion.div whileHover={{ scale: 1.05, y: -4 }} transition={{ duration: 0.2 }} className="card-3d">
                <Card className="holographic-card neon-glow hover:border-primary/60 transition-all duration-300">
                  <CardContent className="p-6 relative">
                    <div className="text-3xl font-bold text-primary mb-1 neon-text">{stats.total}</div>
                    <div className="text-sm text-muted-foreground">Total Executions</div>
                  </CardContent>
                </Card>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05, y: -4 }} transition={{ duration: 0.2 }} className="card-3d">
                <Card className="holographic-card hover:border-success/60 transition-all duration-300" style={{ boxShadow: '0 0 20px hsl(142 76% 50% / 0.2)' }}>
                  <CardContent className="p-6 relative">
                    <div className="text-3xl font-bold text-success mb-1 neon-text">{stats.successful}</div>
                    <div className="text-sm text-muted-foreground">Successful</div>
                  </CardContent>
                </Card>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05, y: -4 }} transition={{ duration: 0.2 }} className="card-3d">
                <Card className="holographic-card hover:border-destructive/60 transition-all duration-300" style={{ boxShadow: '0 0 20px hsl(0 84% 60% / 0.2)' }}>
                  <CardContent className="p-6 relative">
                    <div className="text-3xl font-bold text-destructive mb-1 neon-text">{stats.failed}</div>
                    <div className="text-sm text-muted-foreground">Failed</div>
                  </CardContent>
                </Card>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05, y: -4 }} transition={{ duration: 0.2 }} className="card-3d">
                <Card className="holographic-card neon-glow-accent hover:border-info/60 transition-all duration-300">
                  <CardContent className="p-6 relative">
                    <div className="text-3xl font-bold text-info mb-1 neon-text">{playbooks.length}</div>
                    <div className="text-sm text-muted-foreground">Available Playbooks</div>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.3 }}
            >
              <Tabs defaultValue="playbooks" className="space-y-6">
                <TabsList className="bg-card/50 backdrop-blur-sm">
                  <TabsTrigger value="playbooks">Playbooks</TabsTrigger>
                  <TabsTrigger value="executions">Execution Log</TabsTrigger>
                  <TabsTrigger value="agents">Agent Management</TabsTrigger>
                </TabsList>

                <TabsContent value="playbooks" className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {playbooks.map((playbook) => {
                    const PlaybookIcon = playbook.icon;
                    return <PlaybookCard
                      key={playbook.id}
                      playbook={playbook}
                      stats={stats.byPlaybook[playbook.id] || 0}
                      onExecute={(details) => executePlaybook(playbook.id, details)}
                    />;
                  })}
                </div>
              </TabsContent>

                <TabsContent value="executions" className="space-y-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                      <CardHeader className="pb-4">
                        <CardTitle className="text-xl font-semibold">Strike Execution Log</CardTitle>
                        <CardDescription className="text-sm text-muted-foreground">History of all active defense playbook executions</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ScrollArea className="h-[600px] pr-4">
                          {executions.length === 0 ? (
                            <div className="text-center py-12 text-muted-foreground">
                              No playbook executions yet. Execute a playbook to see it here.
                            </div>
                          ) : (
                            <div className="space-y-4">
                              {executions.map((execution, index) => (
                                <motion.div
                                  key={execution.id}
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ duration: 0.2, delay: index * 0.05 }}
                                >
                                  <Card className="border-border/50 bg-card/30 hover:bg-card/50 transition-all duration-200">
                                    <CardContent className="p-6">
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="uppercase">
                                      {execution.playbook}
                                    </Badge>
                                    {execution.success ? (
                                      <Badge variant="default" className="bg-success/10 text-success">
                                        Success
                                      </Badge>
                                    ) : (
                                      <Badge variant="destructive">Failed</Badge>
                                    )}
                                  </div>
                                  <span className="text-xs text-muted-foreground">
                                    {new Date(execution.timestamp).toLocaleString()}
                                  </span>
                                </div>
                                <div className="mt-2 text-sm">
                                  <pre className="bg-muted p-2 rounded text-xs overflow-x-auto">
                                    {JSON.stringify(execution.details, null, 2)}
                                  </pre>
                                      </div>
                                    </CardContent>
                                  </Card>
                                </motion.div>
                              ))}
                            </div>
                          )}
                        </ScrollArea>
                      </CardContent>
                    </Card>
                  </motion.div>
                </TabsContent>

                <TabsContent value="agents" className="space-y-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card className="glass-enhanced animated-border">
                      <CardHeader>
                        <CardTitle className="text-xl font-semibold terminal-text">Strike Agents</CardTitle>
                        <CardDescription className="text-sm text-muted-foreground">
                          Manage offensive agents and view agent activity
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <Card className="border-border/50 bg-card/30">
                              <CardContent className="p-4">
                                <div className="text-2xl font-bold text-primary mb-1">8</div>
                                <div className="text-sm text-muted-foreground">Active Agents</div>
                              </CardContent>
                            </Card>
                            <Card className="border-border/50 bg-card/30">
                              <CardContent className="p-4">
                                <div className="text-2xl font-bold text-warning mb-1">45</div>
                                <div className="text-sm text-muted-foreground">Password Spray Tests</div>
                              </CardContent>
                            </Card>
                            <Card className="border-border/50 bg-card/30">
                              <CardContent className="p-4">
                                <div className="text-2xl font-bold text-info mb-1">12</div>
                                <div className="text-sm text-muted-foreground">SSH Brute Force (Test)</div>
                              </CardContent>
                            </Card>
                            <Card className="border-border/50 bg-card/30">
                              <CardContent className="p-4">
                                <div className="text-2xl font-bold text-success mb-1">23</div>
                                <div className="text-sm text-muted-foreground">Web Fuzzing Runs</div>
                              </CardContent>
                            </Card>
                          </div>
                          <div className="border rounded-lg p-4">
                            <h4 className="font-semibold mb-3">Agent Activity</h4>
                            <ScrollArea className="h-[400px]">
                              <div className="space-y-2 text-sm font-mono">
                                {[
                                  { time: "10:25:12", agent: "strike-01", action: "Password spray test completed (local)" },
                                  { time: "10:24:45", agent: "strike-02", action: "SSH brute force test (test mode)" },
                                  { time: "10:23:22", agent: "strike-03", action: "Web fuzzing scan started" },
                                ].map((log, i) => (
                                  <div key={i} className="flex gap-3 text-xs">
                                    <span className="text-muted-foreground">{log.time}</span>
                                    <span className="text-warning">{log.agent}</span>
                                    <span className="text-foreground">{log.action}</span>
                                  </div>
                                ))}
                              </div>
                            </ScrollArea>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </TabsContent>
              </Tabs>
            </motion.div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Strike;

