import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useSidebar } from "@/hooks/useSidebar";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { Wifi, Shield, AlertTriangle, Radio } from "lucide-react";
import { useState } from "react";

export default function WiFiAssessment() {
  const { sidebarCollapsed, mobileMenuOpen, setMobileMenuOpen, handleMenuToggle } = useSidebar();
  const [wordlist, setWordlist] = useState("");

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
                <Wifi className="h-8 w-8 text-primary" />
                WiFi Assessment
              </h1>
              <p className="text-sm text-muted-foreground">
                Safe offline WiFi security testing (Test Mode Only)
              </p>
            </div>

            <Alert className="mb-6 border-warning/20 bg-warning/5">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Offline Safe Mode:</strong> All features operate in test mode only.
                No real-world attacks are performed. All testing is done against local test environments.
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="glass-enhanced">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Radio className="h-5 w-5 text-primary" />
                    WPA Handshake Capture
                  </CardTitle>
                  <CardDescription>Test-mode handshake capture</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="text-sm">Test mode only</p>
                  </div>
                  <Button className="w-full" variant="outline" disabled>
                    Capture (Test Mode)
                  </Button>
                </CardContent>
              </Card>

              <Card className="glass-enhanced">
                <CardHeader>
                  <CardTitle>Wordlist Tester</CardTitle>
                  <CardDescription>Test passwords against local wordlist</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Wordlist</label>
                    <Input
                      value={wordlist}
                      onChange={(e) => setWordlist(e.target.value)}
                      placeholder="Enter wordlist file path"
                    />
                  </div>
                  <Button className="w-full" variant="outline" disabled>
                    Test Wordlist (Local)
                  </Button>
                </CardContent>
              </Card>

              <Card className="glass-enhanced">
                <CardHeader>
                  <CardTitle>Device Discovery</CardTitle>
                  <CardDescription>Discover devices on local network</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <Wifi className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="text-sm">Local network only</p>
                  </div>
                  <Button className="w-full" variant="outline" disabled>
                    Discover Devices
                  </Button>
                </CardContent>
              </Card>

              <Card className="glass-enhanced md:col-span-2 lg:col-span-3">
                <CardHeader>
                  <CardTitle>Channel Analyzer</CardTitle>
                  <CardDescription>Analyze WiFi channel usage (local network)</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <Radio className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Channel analysis coming soon</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

