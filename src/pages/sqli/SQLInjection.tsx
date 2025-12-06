import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useSidebar } from "@/hooks/useSidebar";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { Database, AlertTriangle, Shield, TestTube } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

export default function SQLInjection() {
  const { sidebarCollapsed, mobileMenuOpen, setMobileMenuOpen, handleMenuToggle } = useSidebar();
  const [payload, setPayload] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [testing, setTesting] = useState(false);

  const handleTest = async () => {
    if (!payload.trim()) return;
    setTesting(true);
    // TODO: Call safe local SQLi testing API
    setTimeout(() => {
      setResults([
        {
          id: "1",
          vulnerability: "SQL Injection detected",
          severity: "high",
          pattern: "Union-based SQLi",
          recommendation: "Use parameterized queries",
        },
      ]);
      setTesting(false);
    }, 1000);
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
                <Database className="h-8 w-8 text-primary" />
                SQL Injection Analyzer
              </h1>
              <p className="text-sm text-muted-foreground">
                Safe local testing environment for SQL injection detection
              </p>
            </div>

            <Alert className="mb-6 border-warning/20 bg-warning/5">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Local Test Mode Only:</strong> This tool only tests against local, safe test environments.
                No external systems are targeted.
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glass-enhanced">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TestTube className="h-5 w-5 text-primary" />
                    Payload Testing
                  </CardTitle>
                  <CardDescription>
                    Test SQL injection payloads in a safe local environment
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">SQL Payload</label>
                    <Textarea
                      value={payload}
                      onChange={(e) => setPayload(e.target.value)}
                      placeholder="Enter SQL injection payload (e.g., ' OR '1'='1)"
                      className="min-h-[200px] font-mono"
                    />
                  </div>
                  <Button onClick={handleTest} disabled={testing || !payload.trim()} className="w-full">
                    {testing ? "Testing..." : "Test Payload"}
                  </Button>
                </CardContent>
              </Card>

              <Card className="glass-enhanced">
                <CardHeader>
                  <CardTitle>Test Results</CardTitle>
                  <CardDescription>Vulnerability detection results</CardDescription>
                </CardHeader>
                <CardContent>
                  {results.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No results yet</p>
                      <p className="text-xs mt-2">Enter a payload and click Test</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {results.map((result) => (
                        <motion.div
                          key={result.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="border rounded-lg p-4"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-semibold">{result.vulnerability}</h4>
                            <Badge variant="destructive">{result.severity}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            Pattern: {result.pattern}
                          </p>
                          <p className="text-sm">
                            <strong>Recommendation:</strong> {result.recommendation}
                          </p>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

