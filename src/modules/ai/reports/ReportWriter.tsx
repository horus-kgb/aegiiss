import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FileText, Download, Loader2 } from "lucide-react";
import { ReportOptions, GeneratedReport } from "../types";
import { motion } from "framer-motion";

interface ReportWriterProps {
  scanResults?: any; // Scan results data
  forensicResults?: any; // Forensic results data
}

export function ReportWriter({ scanResults, forensicResults }: ReportWriterProps) {
  const [format, setFormat] = useState<"executive" | "technical" | "summary">("executive");
  const [includeCharts, setIncludeCharts] = useState(true);
  const [includeRecommendations, setIncludeRecommendations] = useState(true);
  const [generatedReport, setGeneratedReport] = useState<GeneratedReport | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    // TODO: Call AI API endpoint
    setTimeout(() => {
      const mockReport: GeneratedReport = {
        id: Date.now().toString(),
        title: `${format.charAt(0).toUpperCase() + format.slice(1)} Security Report`,
        content: `# ${format.charAt(0).toUpperCase() + format.slice(1)} Security Report\n\nGenerated: ${new Date().toLocaleString()}\n\n## Executive Summary\n\nThis report contains security analysis findings...\n\n## Findings\n\n- Critical vulnerabilities: 3\n- High severity: 12\n- Medium severity: 25\n- Low severity: 8\n\n## Recommendations\n\n1. Implement immediate patches for critical vulnerabilities\n2. Review and update security policies\n3. Conduct regular security assessments`,
        format,
        generatedAt: new Date(),
      };
      setGeneratedReport(mockReport);
      setLoading(false);
    }, 2000);
  };

  const handleDownload = (format: "pdf" | "txt") => {
    if (!generatedReport) return;
    // TODO: Implement actual download
    const blob = new Blob([generatedReport.content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${generatedReport.title}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <Card className="glass-enhanced">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            AI Report Writer
          </CardTitle>
          <CardDescription>
            Generate professional security reports from scan and forensic results
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Report Format</label>
              <Select value={format} onValueChange={(v: any) => setFormat(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="executive">Executive Summary</SelectItem>
                  <SelectItem value="technical">Technical Report</SelectItem>
                  <SelectItem value="summary">Brief Summary</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="charts"
                checked={includeCharts}
                onCheckedChange={(checked) => setIncludeCharts(checked as boolean)}
              />
              <label htmlFor="charts" className="text-sm font-medium">
                Include Charts and Visualizations
              </label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="recommendations"
                checked={includeRecommendations}
                onCheckedChange={(checked) => setIncludeRecommendations(checked as boolean)}
              />
              <label htmlFor="recommendations" className="text-sm font-medium">
                Include Recommendations
              </label>
            </div>
          </div>

          <Button onClick={handleGenerate} disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating Report...
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 mr-2" />
                Generate Report
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {generatedReport && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="glass-enhanced">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{generatedReport.title}</CardTitle>
                  <CardDescription>
                    Generated {generatedReport.generatedAt.toLocaleString()}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleDownload("txt")}>
                    <Download className="h-4 w-4 mr-2" />
                    Download TXT
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDownload("pdf")}>
                    <Download className="h-4 w-4 mr-2" />
                    Download PDF
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <div className="prose prose-invert max-w-none">
                  <pre className="whitespace-pre-wrap font-sans text-sm">{generatedReport.content}</pre>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}

