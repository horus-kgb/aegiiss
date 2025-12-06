import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useSidebar } from "@/hooks/useSidebar";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { Users, CreditCard, BarChart3, Key, Building2 } from "lucide-react";

export default function Organization() {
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
                <Building2 className="h-8 w-8 text-primary" />
                Organization Management
              </h1>
              <p className="text-sm text-muted-foreground">
                Manage teams, usage analytics, billing, and API keys
              </p>
            </div>

            <Tabs defaultValue="teams" className="space-y-6">
              <TabsList className="bg-card/50 backdrop-blur-sm">
                <TabsTrigger value="teams">Teams</TabsTrigger>
                <TabsTrigger value="analytics">Usage Analytics</TabsTrigger>
                <TabsTrigger value="billing">Billing</TabsTrigger>
                <TabsTrigger value="api-keys">API Keys</TabsTrigger>
              </TabsList>

              <TabsContent value="teams" className="space-y-6">
                <Card className="glass-enhanced">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-primary" />
                      Team Management
                    </CardTitle>
                    <CardDescription>Manage organization teams and members</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold">Security Team</h4>
                          <p className="text-sm text-muted-foreground">5 members</p>
                        </div>
                        <Button variant="outline">Manage</Button>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold">Red Team</h4>
                          <p className="text-sm text-muted-foreground">3 members</p>
                        </div>
                        <Button variant="outline">Manage</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="analytics" className="space-y-6">
                <Card className="glass-enhanced">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-primary" />
                      Usage Analytics
                    </CardTitle>
                    <CardDescription>View platform usage statistics</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="border rounded-lg p-4">
                        <div className="text-2xl font-bold text-primary mb-1">1,247</div>
                        <div className="text-sm text-muted-foreground">Jobs This Month</div>
                      </div>
                      <div className="border rounded-lg p-4">
                        <div className="text-2xl font-bold text-success mb-1">89%</div>
                        <div className="text-sm text-muted-foreground">Success Rate</div>
                      </div>
                      <div className="border rounded-lg p-4">
                        <div className="text-2xl font-bold text-info mb-1">12.5 GB</div>
                        <div className="text-sm text-muted-foreground">Storage Used</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="billing" className="space-y-6">
                <Card className="glass-enhanced">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5 text-primary" />
                      Billing & Subscription
                    </CardTitle>
                    <CardDescription>Manage subscription and billing (UI Placeholder)</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-12 text-muted-foreground">
                      <CreditCard className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Billing management</p>
                      <p className="text-xs mt-2">Billing integration coming soon</p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="api-keys" className="space-y-6">
                <Card className="glass-enhanced">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Key className="h-5 w-5 text-primary" />
                      API Key Management
                    </CardTitle>
                    <CardDescription>Create and manage API keys for programmatic access</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-2">
                      <Input placeholder="API Key Name" className="flex-1" />
                      <Button>Create Key</Button>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between border rounded-lg p-3">
                        <div>
                          <div className="font-semibold">Production API Key</div>
                          <div className="text-sm text-muted-foreground font-mono">aeg_*****</div>
                        </div>
                        <div className="flex gap-2">
                          <Badge variant="outline">Active</Badge>
                          <Button variant="ghost" size="sm">Revoke</Button>
                        </div>
                      </div>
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

