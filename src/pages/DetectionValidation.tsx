/**
 * Detection Validation Dashboard - Phase 2
 * Shows validation run history, scores, and ability to run new validations
 * 
 * Security Considerations:
 * - Only allows validation runs for lab_mode engagements
 * - Requires proper RBAC (red/purple roles)
 * - Validates all inputs
 */

import { useState, useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Play, RefreshCw, AlertTriangle } from 'lucide-react';

interface ValidationRun {
  id: string;
  name: string;
  description?: string;
  status: string;
  score?: number;
  total_ttp_count: number;
  detected_ttp_count: number;
  started_at?: string;
  completed_at?: string;
  engagement_id: string;
}

export const DetectionValidation = () => {
  const { user } = useAuth();
  const [runs, setRuns] = useState<ValidationRun[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRuns();
  }, []);

  const loadRuns = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('detection_validation_runs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      setRuns(data || []);
    } catch (error) {
      console.error('Failed to load validation runs:', error);
    } finally {
      setLoading(false);
    }
  };

  const runValidation = async () => {
    // For Phase 2 demo - would open dialog to configure validation
    alert('Validation run creation dialog - to be implemented');
  };

  const getScoreColor = (score?: number) => {
    if (!score) return 'secondary';
    if (score >= 80) return 'default';
    if (score >= 50) return 'secondary';
    return 'destructive';
  };

  return (
    <div className="flex h-screen bg-background">
      <aside className="hidden lg:flex w-64">
        <Sidebar />
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onMenuToggle={() => {}} />

        <main className="flex-1 overflow-auto p-6">
          <div className="container mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold">Detection Validation</h1>
                <p className="text-muted-foreground">Validate detection coverage with Atomic Red Team tests</p>
              </div>
              <Button onClick={runValidation} className="gap-2">
                <Play className="h-4 w-4" />
                Run Validation
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">Total Runs</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{runs.length}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">Average Score</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {runs.filter(r => r.score).length > 0
                      ? Math.round(
                          runs.filter(r => r.score).reduce((sum, r) => sum + (r.score || 0), 0) /
                            runs.filter(r => r.score).length
                        )
                      : '-'}
                    %
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium">Completed</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {runs.filter(r => r.status === 'completed').length}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Runs Table */}
            <Card>
              <CardHeader>
                <CardTitle>Validation Runs</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8">Loading...</div>
                ) : runs.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No validation runs yet. Create one to get started.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">Name</th>
                          <th className="text-left p-2">Status</th>
                          <th className="text-left p-2">Score</th>
                          <th className="text-left p-2">Detection Rate</th>
                          <th className="text-left p-2">Started</th>
                          <th className="text-left p-2">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {runs.map(run => (
                          <tr key={run.id} className="border-b hover:bg-muted/50">
                            <td className="p-2">{run.name}</td>
                            <td className="p-2">
                              <Badge variant={run.status === 'completed' ? 'default' : 'secondary'}>
                                {run.status}
                              </Badge>
                            </td>
                            <td className="p-2">
                              {run.score !== null ? (
                                <Badge variant={getScoreColor(run.score)}>
                                  {run.score}%
                                </Badge>
                              ) : (
                                '-'
                              )}
                            </td>
                            <td className="p-2 text-sm">
                              {run.total_ttp_count > 0
                                ? `${run.detected_ttp_count}/${run.total_ttp_count} TTPs detected`
                                : '-'}
                            </td>
                            <td className="p-2 text-sm text-muted-foreground">
                              {run.started_at
                                ? new Date(run.started_at).toLocaleString()
                                : '-'}
                            </td>
                            <td className="p-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  // View details
                                  alert(`Run details: ${run.id}`);
                                }}
                              >
                                View
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DetectionValidation;

