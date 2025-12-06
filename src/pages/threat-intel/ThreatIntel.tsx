import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSidebar } from "@/hooks/useSidebar";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { Shield, Search, Globe, MapPin, FileText, Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import type { IPReputation, IOCResult, GeoIPData } from "@/modules/threat-intel/types";

export default function ThreatIntel() {
  const { sidebarCollapsed, mobileMenuOpen, setMobileMenuOpen, handleMenuToggle } = useSidebar();
  const [ipQuery, setIPQuery] = useState("");
  const [iocQuery, setIOCQuery] = useState("");
  const [ipResults, setIPResults] = useState<IPReputation | null>(null);
  const [iocResults, setIOCResults] = useState<IOCResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleIPLookup = async () => {
    if (!ipQuery.trim()) return;
    setLoading(true);
    // TODO: Call threat intel API
    setTimeout(() => {
      setIPResults({
        ip: ipQuery,
        reputation: "suspicious",
        score: 65,
        sources: ["VirusTotal", "AbuseIPDB"],
        country: "US",
        asn: "AS12345",
      });
      setLoading(false);
    }, 1000);
  };

  const handleIOCLookup = async () => {
    if (!iocQuery.trim()) return;
    setLoading(true);
    // TODO: Call IOC API
    setTimeout(() => {
      setIOCResults({
        type: "hash",
        value: iocQuery,
        threatLevel: "high",
        matches: [
          {
            source: "VirusTotal",
            description: "Known malware hash",
            firstSeen: new Date("2024-01-15"),
            lastSeen: new Date(),
          },
        ],
      });
      setLoading(false);
    }, 1000);
  };

  const reputationColors = {
    clean: "bg-success/10 text-success border-success/20",
    suspicious: "bg-warning/10 text-warning border-warning/20",
    malicious: "bg-destructive/10 text-destructive border-destructive/20",
    unknown: "bg-muted text-muted-foreground",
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
                <Shield className="h-8 w-8 text-primary" />
                Threat Intelligence
              </h1>
              <p className="text-sm text-muted-foreground">
                IP reputation, IOC lookup, and threat feed aggregation
              </p>
            </div>

            <Tabs defaultValue="ip" className="space-y-6">
              <TabsList className="bg-card/50 backdrop-blur-sm">
                <TabsTrigger value="ip">IP Reputation</TabsTrigger>
                <TabsTrigger value="ioc">IOC Lookup</TabsTrigger>
                <TabsTrigger value="geoip">Geo-IP Map</TabsTrigger>
                <TabsTrigger value="feeds">Threat Feeds</TabsTrigger>
              </TabsList>

              <TabsContent value="ip" className="space-y-6">
                <Card className="glass-enhanced">
                  <CardHeader>
                    <CardTitle>IP Reputation Check</CardTitle>
                    <CardDescription>Check IP address reputation across multiple sources</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        value={ipQuery}
                        onChange={(e) => setIPQuery(e.target.value)}
                        placeholder="Enter IP address (e.g., 192.168.1.1)"
                        className="flex-1"
                      />
                      <Button onClick={handleIPLookup} disabled={loading || !ipQuery.trim()}>
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                      </Button>
                    </div>
                    {ipResults && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="border rounded-lg p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold">{ipResults.ip}</h3>
                          <Badge className={reputationColors[ipResults.reputation]}>
                            {ipResults.reputation.toUpperCase()}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Reputation Score:</span>
                            <span className="ml-2 font-semibold">{ipResults.score}/100</span>
                          </div>
                          {ipResults.country && (
                            <div>
                              <span className="text-muted-foreground">Country:</span>
                              <span className="ml-2">{ipResults.country}</span>
                            </div>
                          )}
                          {ipResults.asn && (
                            <div>
                              <span className="text-muted-foreground">ASN:</span>
                              <span className="ml-2">{ipResults.asn}</span>
                            </div>
                          )}
                        </div>
                        {ipResults.sources.length > 0 && (
                          <div>
                            <p className="text-sm font-semibold mb-2">Sources:</p>
                            <div className="flex flex-wrap gap-2">
                              {ipResults.sources.map((source) => (
                                <Badge key={source} variant="outline">
                                  {source}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="ioc" className="space-y-6">
                <Card className="glass-enhanced">
                  <CardHeader>
                    <CardTitle>IOC Lookup</CardTitle>
                    <CardDescription>Lookup Indicators of Compromise (hashes, URLs, domains)</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        value={iocQuery}
                        onChange={(e) => setIOCQuery(e.target.value)}
                        placeholder="Enter hash, URL, or domain"
                        className="flex-1"
                      />
                      <Button onClick={handleIOCLookup} disabled={loading || !iocQuery.trim()}>
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                      </Button>
                    </div>
                    {iocResults && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="border rounded-lg p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold">{iocResults.value}</h3>
                            <p className="text-sm text-muted-foreground">Type: {iocResults.type.toUpperCase()}</p>
                          </div>
                          <Badge
                            className={
                              iocResults.threatLevel === "critical"
                                ? "bg-destructive text-destructive-foreground"
                                : iocResults.threatLevel === "high"
                                ? "bg-destructive/10 text-destructive"
                                : "bg-warning/10 text-warning"
                            }
                          >
                            {iocResults.threatLevel.toUpperCase()}
                          </Badge>
                        </div>
                        {iocResults.matches.length > 0 && (
                          <div>
                            <p className="text-sm font-semibold mb-2">Matches:</p>
                            <div className="space-y-2">
                              {iocResults.matches.map((match, i) => (
                                <div key={i} className="border rounded p-2 text-sm">
                                  <div className="font-semibold">{match.source}</div>
                                  <div className="text-muted-foreground">{match.description}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="geoip" className="space-y-6">
                <Card className="glass-enhanced">
                  <CardHeader>
                    <CardTitle>Geo-IP Map</CardTitle>
                    <CardDescription>Visualize IP addresses on a world map</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[500px] flex items-center justify-center border rounded-lg bg-muted/20">
                      <div className="text-center text-muted-foreground">
                        <MapPin className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p>Geo-IP map visualization</p>
                        <p className="text-xs mt-2">Map integration coming soon</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="feeds" className="space-y-6">
                <Card className="glass-enhanced">
                  <CardHeader>
                    <CardTitle>Threat Feed Aggregator</CardTitle>
                    <CardDescription>Manage and monitor threat intelligence feeds</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-12 text-muted-foreground">
                      <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Threat feed management</p>
                      <p className="text-xs mt-2">Feed configuration coming soon</p>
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

