import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSidebar } from "@/hooks/useSidebar";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { Puzzle, Download, Shield, Eye, Target, Database } from "lucide-react";
import { motion } from "framer-motion";

export default function Plugins() {
  const { sidebarCollapsed, mobileMenuOpen, setMobileMenuOpen, handleMenuToggle } = useSidebar();

  const pluginCategories = {
    monitoring: {
      icon: Eye,
      plugins: [
        { name: "Network Monitor Pro", version: "1.2.0", installed: true },
        { name: "Log Aggregator", version: "2.1.0", installed: false },
      ],
    },
    forensics: {
      icon: Database,
      plugins: [
        { name: "Advanced Timeline Parser", version: "1.0.5", installed: true },
        { name: "Memory Analyzer", version: "3.2.1", installed: false },
      ],
    },
    "threat-intel": {
      icon: Shield,
      plugins: [
        { name: "VirusTotal Integration", version: "1.5.0", installed: true },
        { name: "AbuseIPDB Connector", version: "2.0.0", installed: false },
      ],
    },
    pentest: {
      icon: Target,
      plugins: [
        { name: "Advanced Nmap Scans", version: "1.8.0", installed: true },
        { name: "Custom Payload Generator", version: "1.3.0", installed: false },
      ],
    },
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
            <div className="mb-8">
              <h1 className="text-3xl font-semibold text-foreground flex items-center gap-3 mb-2">
                <Puzzle className="h-8 w-8 text-primary" />
                Plugin Ecosystem
              </h1>
              <p className="text-sm text-muted-foreground">
                Install and manage plugins for extended functionality
              </p>
            </div>

            <Tabs defaultValue="monitoring" className="space-y-6">
              <TabsList className="bg-card/50 backdrop-blur-sm">
                {Object.keys(pluginCategories).map((category) => (
                  <TabsTrigger key={category} value={category}>
                    {category.replace("-", " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                  </TabsTrigger>
                ))}
              </TabsList>

              {Object.entries(pluginCategories).map(([category, data]) => {
                const Icon = data.icon;
                return (
                  <TabsContent key={category} value={category} className="space-y-6">
                    <Card className="glass-enhanced">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Icon className="h-5 w-5 text-primary" />
                          {category.replace("-", " ").replace(/\b\w/g, (l) => l.toUpperCase())} Plugins
                        </CardTitle>
                        <CardDescription>
                          Extend {category} capabilities with plugins
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {data.plugins.map((plugin, index) => (
                            <motion.div
                              key={plugin.name}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.1 }}
                              className="border rounded-lg p-4 hover:bg-card/50 transition-all"
                            >
                              <div className="flex items-start justify-between mb-2">
                                <div>
                                  <h4 className="font-semibold">{plugin.name}</h4>
                                  <p className="text-sm text-muted-foreground">v{plugin.version}</p>
                                </div>
                                {plugin.installed && (
                                  <Badge variant="outline" className="bg-success/10 text-success">
                                    Installed
                                  </Badge>
                                )}
                              </div>
                              <Button
                                size="sm"
                                variant={plugin.installed ? "outline" : "default"}
                                className="w-full mt-3"
                              >
                                {plugin.installed ? "Uninstall" : (
                                  <>
                                    <Download className="h-4 w-4 mr-2" />
                                    Install (Sandbox)
                                  </>
                                )}
                              </Button>
                            </motion.div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                );
              })}
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}

