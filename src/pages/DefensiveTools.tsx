import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { ToolCard } from "@/components/tools/ToolCard";
import { ToolExecutionDialog } from "@/components/tools/ToolExecutionDialog";
import { JobMonitor } from "@/components/jobs/JobMonitor";
import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Search, Shield, AlertTriangle, Eye, Activity, Database, Filter, Settings } from "lucide-react";
import { useSidebar } from "@/hooks/useSidebar";
import { useTools } from "@/hooks/useTools";
import { getToolDisplayName, getToolMapping, getToolIcon } from "@/lib/toolMappings";

const DefensiveTools = () => {
  const { sidebarCollapsed, mobileMenuOpen, setMobileMenuOpen, handleMenuToggle } = useSidebar();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showJobMonitor, setShowJobMonitor] = useState(false);
  const [executionDialog, setExecutionDialog] = useState<{
    open: boolean;
    tool: any;
  }>({ open: false, tool: null });

  // Load tools from database
  const { data: tools, isLoading: toolsLoading } = useTools();
  
  // Map database tools to expected format - filter for defensive tools
  const defensiveTools = useMemo(() => {
    if (!tools) return [];
    
    return tools
      .filter(tool => {
        // Show defensive tools (monitoring, forensics, threat-hunting, incident-response)
        const defensiveCategories = ['monitoring', 'forensics', 'threat-hunting', 'incident-response'];
        return defensiveCategories.includes(tool.category || '');
      })
      .map(tool => {
        const mapping = getToolMapping(tool.name);
        const manifest = tool.manifest;
        
        return {
          name: tool.name,
          displayName: mapping?.displayName || getToolDisplayName(tool.name),
          description: mapping?.description || 
                      manifest?.parameters?.find((p: any) => p.name === 'target')?.description || 
                      `${tool.name} defensive security tool`,
          icon: getToolIcon(tool.name),
          category: tool.category || 'monitoring',
          version: "1.0.0",
          lastUsed: "Never",
          status: tool.status || 'ready',
        };
      });
  }, [tools]);

  const categories = useMemo(() => [
    { id: "all", name: "All Categories", count: defensiveTools.length },
    { id: "monitoring", name: "Monitoring", count: defensiveTools.filter(t => t.category === "monitoring").length },
    { id: "incident-response", name: "Incident Response", count: defensiveTools.filter(t => t.category === "incident-response").length },
    { id: "threat-hunting", name: "Threat Hunting", count: defensiveTools.filter(t => t.category === "threat-hunting").length },
    { id: "forensics", name: "Forensics", count: defensiveTools.filter(t => t.category === "forensics").length }
  ], [defensiveTools]);
  
  if (toolsLoading) {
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
            <div className="container mx-auto p-6">
              <div className="text-center py-12">
                <p className="text-muted-foreground">Loading tools...</p>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const filteredTools = defensiveTools.filter(tool => {
    const matchesSearch = tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || tool.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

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
                <h1 className="text-2xl font-bold text-foreground flex items-center gap-3">
                  <Shield className="h-8 w-8 text-success" />
                  Defensive Security Tools
                </h1>
                <p className="text-muted-foreground">Monitor, detect, and respond to security threats</p>
              </div>
              <Button 
                onClick={() => setShowJobMonitor(!showJobMonitor)}
                variant="outline" 
                className="gap-2"
              >
                <Activity className="h-4 w-4" />
                Job Monitor
              </Button>
            </div>

            {/* System Status Card */}
            <Card className="mb-6 border-success/20 bg-success/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-success">
                  <Shield className="h-5 w-5" />
                  Defensive Posture: Strong
                </CardTitle>
                <CardDescription>
                  All defensive systems operational and monitoring actively
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-success">98%</div>
                    <div className="text-sm text-muted-foreground">System Health</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">24/7</div>
                    <div className="text-sm text-muted-foreground">Monitoring</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-warning">3</div>
                    <div className="text-sm text-muted-foreground">Active Alerts</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-foreground">&lt; 2min</div>
                    <div className="text-sm text-muted-foreground">Response Time</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search defensive tools..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                Advanced Filters
              </Button>
            </div>

            {/* Category Filters */}
            <div className="flex flex-wrap gap-2 mb-6">
              {categories.map((category) => (
                <Button
                  key={category.id}
                  variant={selectedCategory === category.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category.id)}
                  className="gap-2"
                >
                  {category.name}
                  <Badge variant="secondary" className="text-xs">
                    {category.count}
                  </Badge>
                </Button>
              ))}
            </div>

            {/* Tools Grid */}
            {filteredTools.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredTools.map((tool, index) => (
                  <ToolCard 
                    key={index} 
                    tool={tool} 
                    onRun={() => {
                      if (tool.status === "running") {
                        setShowJobMonitor(true);
                      } else {
                        setExecutionDialog({ open: true, tool });
                      }
                    }}
                    onConfigure={() => {
                      setExecutionDialog({ open: true, tool });
                    }}
                    onLaunch={() => setShowJobMonitor(true)}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <div className="text-muted-foreground mb-4">
                  {searchQuery ? 'No tools found matching your search.' : 'No defensive tools available.'}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Job Monitor */}
      {showJobMonitor && (
        <JobMonitor onClose={() => setShowJobMonitor(false)} />
      )}

      {/* Tool Execution Dialog */}
      {executionDialog.open && executionDialog.tool && (
        <ToolExecutionDialog
          open={executionDialog.open}
          onOpenChange={(open) => setExecutionDialog({ open, tool: null })}
          tool={executionDialog.tool}
        />
      )}
      
    </div>
  );
};

export default DefensiveTools;