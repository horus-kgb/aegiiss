import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useSidebar } from "@/hooks/useSidebar";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { Mail, Globe, Calendar, BarChart3, AlertTriangle } from "lucide-react";
import { useState } from "react";

export default function PhishingSimulation() {
  const { sidebarCollapsed, mobileMenuOpen, setMobileMenuOpen, handleMenuToggle } = useSidebar();
  const [emailTemplate, setEmailTemplate] = useState("");
  const [landingPage, setLandingPage] = useState("");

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
                <Mail className="h-8 w-8 text-primary" />
                Phishing Simulation
              </h1>
              <p className="text-sm text-muted-foreground">
                Training & Education Only - Phishing campaign simulation
              </p>
            </div>

            <Alert className="mb-6 border-warning/20 bg-warning/5">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Training & Education Only:</strong> This module is strictly for security awareness training.
                All campaigns must be authorized and clearly labeled as training exercises.
              </AlertDescription>
            </Alert>

            <Tabs defaultValue="email" className="space-y-6">
              <TabsList className="bg-card/50 backdrop-blur-sm">
                <TabsTrigger value="email">Email Templates</TabsTrigger>
                <TabsTrigger value="landing">Landing Pages</TabsTrigger>
                <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
                <TabsTrigger value="tracking">Tracking & Reports</TabsTrigger>
              </TabsList>

              <TabsContent value="email" className="space-y-6">
                <Card className="glass-enhanced">
                  <CardHeader>
                    <CardTitle>Email Template Builder</CardTitle>
                    <CardDescription>Create phishing email templates for training</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Subject</label>
                      <Input placeholder="Email subject line" />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Email Body</label>
                      <Textarea
                        value={emailTemplate}
                        onChange={(e) => setEmailTemplate(e.target.value)}
                        placeholder="Enter email template HTML or text..."
                        className="min-h-[300px]"
                      />
                    </div>
                    <Button>Save Template</Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="landing" className="space-y-6">
                <Card className="glass-enhanced">
                  <CardHeader>
                    <CardTitle>Landing Page Builder</CardTitle>
                    <CardDescription>Create landing pages for phishing simulations</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Page HTML</label>
                      <Textarea
                        value={landingPage}
                        onChange={(e) => setLandingPage(e.target.value)}
                        placeholder="Enter landing page HTML..."
                        className="min-h-[400px] font-mono"
                      />
                    </div>
                    <Button>Save Landing Page</Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="campaigns" className="space-y-6">
                <Card className="glass-enhanced">
                  <CardHeader>
                    <CardTitle>Campaign Scheduler</CardTitle>
                    <CardDescription>Schedule and manage phishing campaigns</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-12 text-muted-foreground">
                      <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Campaign scheduler</p>
                      <p className="text-xs mt-2">Schedule campaigns here</p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="tracking" className="space-y-6">
                <Card className="glass-enhanced">
                  <CardHeader>
                    <CardTitle>Tracking & Reports</CardTitle>
                    <CardDescription>Monitor opens, clicks, and generate reports</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-12 text-muted-foreground">
                      <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Campaign tracking</p>
                      <p className="text-xs mt-2">View campaign metrics and reports</p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}

