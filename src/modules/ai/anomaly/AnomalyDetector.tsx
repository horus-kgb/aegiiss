import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, AlertTriangle, Loader2 } from "lucide-react";
import { AnomalyResult } from "../types";
import { motion } from "framer-motion";

export function AnomalyDetector() {
  const [logs, setLogs] = useState("");
  const [results, setResults] = useState<AnomalyResult[]>([]);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!logs.trim()) return;

    setLoading(true);
    // TODO: Call AI/ML API endpoint
    // Simulate analysis
    setTimeout(() => {
      const mockResults: AnomalyResult[] = [
        {
          id: "1",
          severity: "high",
          pattern: "Unusual login pattern detected",
          explanation: "Multiple failed login attempts from different IPs within short timeframe",
          confidence: 0.87,
          recommendations: [
            "Review authentication logs",
            "Check for brute force attempts",
            "Consider implementing rate limiting",
          ],
        },
        {
          id: "2",
          severity: "medium",
          pattern: "Suspicious file access pattern",
          explanation: "Unusual file access sequence detected",
          confidence: 0.65,
          recommendations: [
            "Review file access logs",
            "Verify user permissions",
          ],
        },
      ];
      setResults(mockResults);
      setLoading(false);
    }, 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setLogs(event.target?.result as string);
      };
      reader.readAsText(file);
    }
  };

  const severityColors = {
    low: "bg-success/10 text-success border-success/20",
    medium: "bg-warning/10 text-warning border-warning/20",
    high: "bg-destructive/10 text-destructive border-destructive/20",
    critical: "bg-destructive text-destructive-foreground border-destructive",
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card className="glass-enhanced">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Log Upload
          </CardTitle>
          <CardDescription>
            Upload or paste security logs for anomaly detection
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
              <label>
                <Upload className="h-4 w-4 mr-2" />
                Upload File
                <input
                  type="file"
                  className="hidden"
                  accept=".log,.txt,.csv"
                  onChange={handleFileUpload}
                />
              </label>
            </Button>
          </div>
          <Textarea
            value={logs}
            onChange={(e) => setLogs(e.target.value)}
            placeholder="Paste logs here or upload a file..."
            className="min-h-[400px] font-mono text-sm"
          />
          <Button onClick={handleAnalyze} disabled={loading || !logs.trim()} className="w-full">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <AlertTriangle className="h-4 w-4 mr-2" />
                Analyze Logs
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <Card className="glass-enhanced">
        <CardHeader>
          <CardTitle>Anomaly Results</CardTitle>
          <CardDescription>
            {results.length > 0
              ? `${results.length} anomaly${results.length > 1 ? "ies" : "y"} detected`
              : "Results will appear here"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px]">
            {results.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No anomalies detected yet</p>
                <p className="text-xs mt-2">Upload logs and click Analyze</p>
              </div>
            ) : (
              <div className="space-y-4">
                {results.map((result, index) => (
                  <motion.div
                    key={result.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="border rounded-lg p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold">{result.pattern}</h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          {result.explanation}
                        </p>
                      </div>
                      <Badge className={severityColors[result.severity]}>
                        {result.severity.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>Confidence: {(result.confidence * 100).toFixed(0)}%</span>
                    </div>
                    {result.recommendations.length > 0 && (
                      <div className="mt-3 pt-3 border-t">
                        <p className="text-xs font-semibold mb-2">Recommendations:</p>
                        <ul className="space-y-1">
                          {result.recommendations.map((rec, i) => (
                            <li key={i} className="text-xs text-muted-foreground flex items-start gap-2">
                              <span className="text-primary">•</span>
                              <span>{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}

