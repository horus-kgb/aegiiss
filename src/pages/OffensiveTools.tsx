import { useState, useMemo } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useSidebar } from "@/hooks/useSidebar";
import { ToolCard } from "@/components/tools/ToolCard";
import { ToolExecutionDialog } from "@/components/tools/ToolExecutionDialog";
import { JobMonitor } from "@/components/jobs/JobMonitor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { getToolDisplayName, getToolMapping, getToolIcon } from "@/lib/toolMappings";
import { useTools } from "@/hooks/useTools";
import { 
  Target, 
  Search, 
  Globe, 
  Shield, 
  Database,
  Key,
  Wifi,
  Terminal,
  Bug,
  Lock,
  AlertTriangle,
  Play,
  Settings
} from "lucide-react";
import { useLabMode } from "@/hooks/useLabMode";

const OffensiveTools = () => {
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
  
  // Map database tools to expected format with icons and metadata
  const offensiveTools = useMemo(() => {
    if (!tools) return [];
    
    return tools
      .filter(tool => {
        // Only show offensive tools (recon, vuln, exploit, post-exploit, network, osint)
        const offensiveCategories = ['recon', 'vuln', 'exploit', 'post-exploit', 'network', 'osint'];
        return offensiveCategories.includes(tool.category || '');
      })
      .map(tool => {
        const mapping = getToolMapping(tool.name);
        const manifest = tool.manifest;
        
        return {
          name: tool.name,
          displayName: mapping?.displayName || getToolDisplayName(tool.name),
          description: manifest?.parameters?.find((p: any) => p.name === 'target')?.description || 
                      mapping?.description || 
                      `${tool.name} security tool`,
          icon: getToolIcon(tool.name),
          category: tool.category || 'recon',
          version: mapping?.version || '1.0.0',
          lastUsed: "Never",
          status: tool.status || 'ready',
        };
      });
  }, [tools]);

  const filteredTools = offensiveTools.filter(tool => {
    const matchesSearch = tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || tool.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = useMemo(() => [
    { id: "all", name: "All Tools", count: offensiveTools.length },
    { id: "recon", name: "Reconnaissance", count: offensiveTools.filter(t => t.category === "recon").length },
    { id: "vuln", name: "Vulnerability", count: offensiveTools.filter(t => t.category === "vuln").length },
    { id: "exploit", name: "Exploitation", count: offensiveTools.filter(t => t.category === "exploit").length },
    { id: "post-exploit", name: "Post-Exploitation", count: offensiveTools.filter(t => t.category === "post-exploit").length },
    { id: "network", name: "Network", count: offensiveTools.filter(t => t.category === "network").length },
    { id: "osint", name: "OSINT", count: offensiveTools.filter(t => t.category === "osint").length },
  ], [offensiveTools]);

  const { isLabModeEnabled, toggleLabMode } = useLabMode();
  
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

  if (showJobMonitor) {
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
              <div className="flex items-center gap-4 mb-6">
                <Button variant="outline" onClick={() => setShowJobMonitor(false)}>
                  ← Back to Tools
                </Button>
                <h1 className="text-2xl font-bold">Job Monitor</h1>
              </div>
              <JobMonitor />
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className={cn("hidden lg:flex transition-all duration-300", sidebarCollapsed ? "w-16" : "w-64")}>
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
        
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto p-6 space-y-6">
            
            {/* Page Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gradient flex items-center gap-3">
                  <Target className="h-8 w-8 text-destructive" />
                  Offensive Tools
                </h1>
                <p className="text-muted-foreground">
                  Reconnaissance, vulnerability assessment, and penetration testing tools
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="outline" className="gap-2">
                  <Settings className="h-4 w-4" />
                  Configure Tools
                </Button>
                <Button variant="default" className="gap-2">
                  <Play className="h-4 w-4" />
                  Quick Scan
                </Button>
              </div>
            </div>

            {/* Lab Mode Warning */}
            <Card className="border-warning/20 bg-warning/5">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="h-5 w-5 text-warning" />
                  <div>
                    <h3 className="font-semibold text-warning">Lab Mode {isLabModeEnabled ? 'Enabled' : 'Required'}</h3>
                    <p className="text-sm text-muted-foreground">
                      Some tools require Lab Mode to be enabled for safety. Only use destructive tools in authorized environments.
                    </p>
                  </div>
                  <Button variant="warning" size="sm" className="ml-auto" onClick={toggleLabMode}>
                    {isLabModeEnabled ? 'Disable Lab Mode' : 'Enable Lab Mode'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search tools..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto">
                {categories.map((category) => (
                  <Button
                    key={category.id}
                    variant={selectedCategory === category.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(category.id)}
                    className="whitespace-nowrap"
                  >
                    {category.name}
                    <Badge variant="secondary" className="ml-2 text-xs">
                      {category.count}
                    </Badge>
                  </Button>
                ))}
              </div>
            </div>

            {/* Tools Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredTools.map((tool) => (
                <ToolCard
                  key={tool.name}
                  tool={{
                    ...tool,
                    name: tool.displayName || tool.name // Use display name if available
                  }}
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
                />
              ))}
            </div>

            {filteredTools.length === 0 && (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Search className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No tools found</h3>
                  <p className="text-muted-foreground text-center">
                    Try adjusting your search query or category filter
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>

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

export default OffensiveTools;