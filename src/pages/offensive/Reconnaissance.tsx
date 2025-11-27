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
import { Search, Radar, Globe, Network, Target, Settings, Filter, Eye } from "lucide-react";
import { useSidebar } from "@/hooks/useSidebar";
import { useTools } from "@/hooks/useTools";
import { getToolDisplayName, getToolMapping, getToolIcon } from "@/lib/toolMappings";

const Reconnaissance = () => {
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
  
  // Map database tools to expected format - filter for reconnaissance tools
  // Deduplicate by tool name (case-insensitive) to avoid showing duplicates
  const reconTools = useMemo(() => {
    if (!tools) return [];
    
    const seen = new Set<string>();
    return tools
      .filter(tool => {
        // Show reconnaissance-related tools (recon, network, osint, subdomain, dns)
        const reconCategories = ['recon', 'network', 'osint', 'subdomain', 'dns'];
        return reconCategories.includes(tool.category || '');
      })
      .filter(tool => {
        // Deduplicate by name (case-insensitive)
        const nameKey = tool.name.toLowerCase();
        if (seen.has(nameKey)) {
          return false; // Skip duplicate
        }
        seen.add(nameKey);
        return true;
      })
      .map(tool => {
        const mapping = getToolMapping(tool.name);
        const manifest = tool.manifest;
        
        return {
          name: tool.name,
          displayName: mapping?.displayName || getToolDisplayName(tool.name),
          description: mapping?.description || 
                      manifest?.parameters?.find((p: any) => p.name === 'target' || p.name === 'domain')?.description || 
                      `${tool.name} reconnaissance tool`,
          icon: getToolIcon(tool.name),
          category: tool.category || 'recon',
          version: "1.0.0",
          lastUsed: "Never",
          status: tool.status || 'ready',
        };
      });
  }, [tools]);

  const categories = useMemo(() => [
    { id: "all", name: "All Tools", count: reconTools.length },
    { id: "network", name: "Network", count: reconTools.filter(t => t.category === "network").length },
    { id: "osint", name: "OSINT", count: reconTools.filter(t => t.category === "osint").length },
    { id: "subdomain", name: "Subdomain", count: reconTools.filter(t => t.category === "subdomain").length },
    { id: "dns", name: "DNS", count: reconTools.filter(t => t.category === "dns").length },
    { id: "recon", name: "Reconnaissance", count: reconTools.filter(t => t.category === "recon").length },
  ], [reconTools]);
  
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

  const filteredTools = reconTools.filter(tool => {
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
                  <Radar className="h-8 w-8 text-primary" />
                  Reconnaissance Tools
                </h1>
                <p className="text-muted-foreground">Information gathering and target enumeration</p>
              </div>
              <Button 
                onClick={() => setShowJobMonitor(!showJobMonitor)}
                variant="outline" 
                className="gap-2"
              >
                <Eye className="h-4 w-4" />
                Job Monitor
              </Button>
            </div>

            {/* Recon Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="text-2xl font-bold text-primary">127</div>
                  <div className="text-sm text-muted-foreground">Active Scans</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-2xl font-bold text-success">2,451</div>
                  <div className="text-sm text-muted-foreground">Hosts Discovered</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-2xl font-bold text-warning">89</div>
                  <div className="text-sm text-muted-foreground">Open Ports</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-2xl font-bold text-foreground">15</div>
                  <div className="text-sm text-muted-foreground">Services Identified</div>
                </CardContent>
              </Card>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search reconnaissance tools..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                Filters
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
                <Radar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <div className="text-muted-foreground mb-4">
                  {searchQuery ? 'No tools found matching your search.' : 'No reconnaissance tools available.'}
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

export default Reconnaissance;
