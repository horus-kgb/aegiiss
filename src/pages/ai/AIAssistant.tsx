import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SecurityCopilot, AnomalyDetector, ReportWriter } from "@/modules/ai";
import { useSidebar } from "@/hooks/useSidebar";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { Bot, AlertTriangle, FileText } from "lucide-react";

export default function AIAssistant() {
  const { sidebarCollapsed, mobileMenuOpen, setMobileMenuOpen, handleMenuToggle } = useSidebar();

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
                <Bot className="h-8 w-8 text-primary" />
                AI Security Assistant
              </h1>
              <p className="text-sm text-muted-foreground">
                AI-powered security analysis, anomaly detection, and report generation
              </p>
            </div>

            <Tabs defaultValue="copilot" className="space-y-6">
              <TabsList className="bg-card/50 backdrop-blur-sm">
                <TabsTrigger value="copilot" className="flex items-center gap-2">
                  <Bot className="h-4 w-4" />
                  Security Copilot
                </TabsTrigger>
                <TabsTrigger value="anomaly" className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Anomaly Detector
                </TabsTrigger>
                <TabsTrigger value="reports" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Report Writer
                </TabsTrigger>
              </TabsList>

              <TabsContent value="copilot" className="space-y-6">
                <div className="h-[calc(100vh-250px)]">
                  <SecurityCopilot />
                </div>
              </TabsContent>

              <TabsContent value="anomaly" className="space-y-6">
                <AnomalyDetector />
              </TabsContent>

              <TabsContent value="reports" className="space-y-6">
                <ReportWriter />
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}

