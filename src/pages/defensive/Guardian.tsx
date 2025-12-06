import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Shield, AlertTriangle, CheckCircle2, Clock, Zap, Activity } from "lucide-react";
import { useSidebar } from "@/hooks/useSidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from "framer-motion";

const Guardian = () => {
  const { sidebarCollapsed, mobileMenuOpen, setMobileMenuOpen, handleMenuToggle } = useSidebar();
  const [testIP, setTestIP] = useState("");
  const [testPath, setTestPath] = useState("");
  const [testMethod, setTestMethod] = useState("GET");
  const [decisions, setDecisions] = useState<Array<{
    id: string;
    timestamp: string;
    ip: string;
    path: string;
    method: string;
    action: "allow" | "block" | "throttle" | "challenge" | "flag";
    score: number;
    rule: string | null;
  }>>([]);

  const handleAnalyze = async () => {
    // TODO: Call Guardian API endpoint
    const newDecision = {
      id: `dec-${Date.now()}`,
      timestamp: new Date().toISOString(),
      ip: testIP,
      path: testPath,
      method: testMethod,
      action: "challenge" as const,
      score: 65,
      rule: "sql_xss_suspected",
    };
    setDecisions([newDecision, ...decisions]);
  };

  const getActionBadge = (action: string) => {
    const variants: Record<string, { variant: "default" | "destructive" | "secondary" | "outline"; className: string }> = {
      allow: { variant: "default", className: "bg-success/10 text-success border-success/20" },
      block: { variant: "destructive", className: "bg-destructive/10 text-destructive border-destructive/20" },
      throttle: { variant: "secondary", className: "bg-warning/10 text-warning border-warning/20" },
      challenge: { variant: "outline", className: "bg-info/10 text-info border-info/20" },
      flag: { variant: "outline", className: "bg-muted text-muted-foreground" },
    };
    const config = variants[action] || variants.flag;
    return <Badge variant={config.variant} className={config.className}>{action.toUpperCase()}</Badge>;
  };

  const stats = {
    total: decisions.length,
    blocked: decisions.filter(d => d.action === "block").length,
    challenged: decisions.filter(d => d.action === "challenge").length,
    allowed: decisions.filter(d => d.action === "allow").length,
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
                  <Shield className="h-8 w-8 text-primary pulse-glow" />
                  <span className="terminal-text">AEGIS Guardian</span>
                </h1>
                <p className="text-sm text-muted-foreground">Defensive shield engine - Threat analysis and protection</p>
              </div>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
            >
              <motion.div
                whileHover={{ scale: 1.05, y: -4 }}
                transition={{ duration: 0.2 }}
                className="card-3d"
              >
                <Card className="holographic-card neon-glow hover:border-primary/60 transition-all duration-300">
                  <CardContent className="p-6 relative">
                    <div className="text-3xl font-bold text-primary mb-1 neon-text">{stats.total}</div>
                    <div className="text-sm text-muted-foreground">Total Decisions</div>
                    <div className="absolute top-0 right-0 w-20 h-20 opacity-10">
                      <div className="circuit-pattern w-full h-full"></div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05, y: -4 }}
                transition={{ duration: 0.2 }}
                className="card-3d"
              >
                <Card className="holographic-card hover:border-destructive/60 transition-all duration-300" style={{ boxShadow: '0 0 20px hsl(0 84% 60% / 0.2)' }}>
                  <CardContent className="p-6 relative">
                    <div className="text-3xl font-bold text-destructive mb-1 neon-text">{stats.blocked}</div>
                    <div className="text-sm text-muted-foreground">Blocked</div>
                  </CardContent>
                </Card>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05, y: -4 }}
                transition={{ duration: 0.2 }}
                className="card-3d"
              >
                <Card className="holographic-card neon-glow-accent hover:border-info/60 transition-all duration-300">
                  <CardContent className="p-6 relative">
                    <div className="text-3xl font-bold text-info mb-1 neon-text">{stats.challenged}</div>
                    <div className="text-sm text-muted-foreground">Challenged</div>
                  </CardContent>
                </Card>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05, y: -4 }}
                transition={{ duration: 0.2 }}
                className="card-3d"
              >
                <Card className="holographic-card hover:border-success/60 transition-all duration-300" style={{ boxShadow: '0 0 20px hsl(142 76% 50% / 0.2)' }}>
                  <CardContent className="p-6 relative">
                    <div className="text-3xl font-bold text-success mb-1 neon-text">{stats.allowed}</div>
                    <div className="text-sm text-muted-foreground">Allowed</div>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.2 }}
            >
            <Tabs defaultValue="analyze" className="space-y-6">
              <TabsList className="bg-card/50 backdrop-blur-sm">
                <TabsTrigger value="analyze">Analyze Request</TabsTrigger>
                <TabsTrigger value="decisions">Decision Log</TabsTrigger>
                <TabsTrigger value="agents">Agent Management</TabsTrigger>
                <TabsTrigger value="rules">Rules & Configuration</TabsTrigger>
              </TabsList>

                <TabsContent value="analyze" className="space-y-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card className="glass-enhanced animated-border data-stream">
                      <CardHeader className="pb-4">
                        <CardTitle className="text-xl font-semibold terminal-text">Request Analysis</CardTitle>
                        <CardDescription className="text-sm text-muted-foreground">Test Guardian threat analysis on a request</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">IP Address</label>
                        <Input
                          value={testIP}
                          onChange={(e) => setTestIP(e.target.value)}
                          placeholder="192.168.1.100"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-2 block">HTTP Method</label>
                        <Input
                          value={testMethod}
                          onChange={(e) => setTestMethod(e.target.value)}
                          placeholder="GET"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Request Path</label>
                      <Input
                        value={testPath}
                        onChange={(e) => setTestPath(e.target.value)}
                        placeholder="/api/users?id=1"
                      />
                    </div>
                        <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                          <Button onClick={handleAnalyze} className="w-full">
                            <Zap className="h-4 w-4 mr-2" />
                            Analyze Request
                          </Button>
                        </motion.div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </TabsContent>

                <TabsContent value="decisions" className="space-y-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card className="glass-enhanced animated-border">
                      <CardHeader className="pb-4">
                        <CardTitle className="text-xl font-semibold terminal-text">Guardian Decisions</CardTitle>
                        <CardDescription className="text-sm text-muted-foreground">Recent threat analysis decisions</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ScrollArea className="h-[600px] pr-4">
                          {decisions.length === 0 ? (
                            <div className="text-center py-12 text-muted-foreground">
                              No decisions yet. Analyze a request to see Guardian in action.
                            </div>
                          ) : (
                            <div className="space-y-4">
                              {decisions.map((decision, index) => (
                                <motion.div
                                  key={decision.id}
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ duration: 0.2, delay: index * 0.05 }}
                                  whileHover={{ scale: 1.02, x: 4 }}
                                >
                                  <Card className="holographic-card hover:border-primary/40 transition-all duration-300">
                                    <CardContent className="p-6">
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex items-center gap-2">
                                    {getActionBadge(decision.action)}
                                    <Badge variant="outline" className="text-xs">
                                      Score: {decision.score}
                                    </Badge>
                                  </div>
                                  <span className="text-xs text-muted-foreground">
                                    {new Date(decision.timestamp).toLocaleString()}
                                  </span>
                                </div>
                                <div className="grid grid-cols-3 gap-2 text-sm mt-2">
                                  <div>
                                    <span className="text-muted-foreground">IP:</span> {decision.ip}
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">Method:</span> {decision.method}
                                  </div>
                                  <div>
                                    <span className="text-muted-foreground">Path:</span> {decision.path}
                                  </div>
                                </div>
                                {decision.rule && (
                                  <div className="mt-2 text-xs text-muted-foreground">
                                    Rule: {decision.rule}
                                  </div>
                                      )}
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

                <TabsContent value="rules" className="space-y-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card className="glass-enhanced animated-border">
                      <CardHeader className="pb-4">
                        <CardTitle className="text-xl font-semibold terminal-text">Guardian Rules</CardTitle>
                        <CardDescription className="text-sm text-muted-foreground">Active threat detection rules and thresholds</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {[
                            { name: "SQL Injection / XSS Detection", desc: "Detects SQL injection and XSS patterns in request body", score: "+60" },
                            { name: "Suspicious User-Agent", desc: "Detects known attack tool user agents (e.g., sqlmap)", score: "+50" },
                            { name: "Invalid HTTP Method", desc: "Flags non-standard HTTP methods", score: "+20" },
                          ].map((rule, index) => (
                            <motion.div
                              key={rule.name}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.2, delay: index * 0.1 }}
                              whileHover={{ scale: 1.03, x: 4 }}
                              className="holographic-card hover:border-primary/40 transition-all duration-300 rounded-lg p-4"
                            >
                              <div className="flex items-center justify-between mb-2">
                                <h4 className="font-medium text-foreground">{rule.name}</h4>
                                <Badge variant="outline" className="bg-success/10 text-success border-success/20">Active</Badge>
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">{rule.desc}</p>
                              <div className="text-xs text-muted-foreground">Score: {rule.score}</div>
                            </motion.div>
                          ))}
                        </div>
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: 0.4 }}
                          className="mt-6 p-6 bg-muted/30 rounded-lg border border-border/50"
                        >
                          <h4 className="font-semibold mb-3 text-foreground">Action Thresholds</h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">Score ≥ 80:</span>
                              <Badge variant="destructive">BLOCK</Badge>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">Score ≥ 50:</span>
                              <Badge variant="outline" className="bg-info/10 text-info border-info/20">CHALLENGE</Badge>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">Score ≥ 30:</span>
                              <Badge variant="secondary">THROTTLE</Badge>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">Score &lt; 30:</span>
                              <Badge variant="default">ALLOW</Badge>
                            </div>
                          </div>
                        </motion.div>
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
                        <CardTitle className="text-xl font-semibold terminal-text">Guardian Agents</CardTitle>
                        <CardDescription className="text-sm text-muted-foreground">
                          Manage defensive agents and view agent logs
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Card className="border-border/50 bg-card/30">
                              <CardContent className="p-4">
                                <div className="text-2xl font-bold text-success mb-1">12</div>
                                <div className="text-sm text-muted-foreground">Active Agents</div>
                              </CardContent>
                            </Card>
                            <Card className="border-border/50 bg-card/30">
                              <CardContent className="p-4">
                                <div className="text-2xl font-bold text-primary mb-1">1,247</div>
                                <div className="text-sm text-muted-foreground">Logs Today</div>
                              </CardContent>
                            </Card>
                            <Card className="border-border/50 bg-card/30">
                              <CardContent className="p-4">
                                <div className="text-2xl font-bold text-warning mb-1">3</div>
                                <div className="text-sm text-muted-foreground">Alerts</div>
                              </CardContent>
                            </Card>
                          </div>
                          <div className="border rounded-lg p-4">
                            <h4 className="font-semibold mb-3">Agent Logs</h4>
                            <ScrollArea className="h-[400px]">
                              <div className="space-y-2 text-sm font-mono">
                                {[
                                  { time: "10:23:45", agent: "agent-01", message: "Malware detection: suspicious process detected" },
                                  { time: "10:22:12", agent: "agent-02", message: "System integrity check passed" },
                                  { time: "10:21:33", agent: "agent-03", message: "Persistence check: no threats found" },
                                ].map((log, i) => (
                                  <div key={i} className="flex gap-3 text-xs">
                                    <span className="text-muted-foreground">{log.time}</span>
                                    <span className="text-primary">{log.agent}</span>
                                    <span className="text-foreground">{log.message}</span>
                                  </div>
                                ))}
                              </div>
                            </ScrollArea>
                          </div>
                          <div className="border rounded-lg p-4">
                            <h4 className="font-semibold mb-3">Remediation Suggestions</h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex items-start gap-2">
                                <span className="text-primary">•</span>
                                <span>Update agent-01 with latest malware signatures</span>
                              </div>
                              <div className="flex items-start gap-2">
                                <span className="text-primary">•</span>
                                <span>Review suspicious process on agent-02</span>
                              </div>
                            </div>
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

export default Guardian;

