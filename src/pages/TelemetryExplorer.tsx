/**
 * Telemetry Explorer Page - Phase 2
 * Displays unified telemetry events with filtering and export capabilities
 * 
 * Security Considerations:
 * - Respects RLS policies (only shows data user has access to)
 * - Validates all filters to prevent injection
 * - Limits query results to prevent DoS
 */

import { useState, useEffect } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { Download, Filter, Search } from 'lucide-react';

interface TelemetryEvent {
  id: string;
  source: string;
  event_type: string;
  payload: Record<string, unknown>;
  timestamp: string;
  engagement_id?: string;
  job_id?: string;
}

export const TelemetryExplorer = () => {
  const [events, setEvents] = useState<TelemetryEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    source: '',
    event_type: '',
    search: '',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    loadEvents();
  }, [filters]);

  const loadEvents = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('telemetry_events')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(1000);

      // Apply filters
      if (filters.source) {
        query = query.eq('source', filters.source);
      }
      if (filters.event_type) {
        query = query.eq('event_type', filters.event_type);
      }
      if (filters.startDate) {
        query = query.gte('timestamp', filters.startDate);
      }
      if (filters.endDate) {
        query = query.lte('timestamp', filters.endDate);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Apply client-side search filter
      let filtered = data || [];
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        filtered = filtered.filter(event =>
          event.source.toLowerCase().includes(searchLower) ||
          event.event_type.toLowerCase().includes(searchLower) ||
          JSON.stringify(event.payload).toLowerCase().includes(searchLower)
        );
      }

      setEvents(filtered);
    } catch (error) {
      console.error('Failed to load telemetry events:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = () => {
    const headers = ['ID', 'Source', 'Event Type', 'Timestamp', 'Payload'];
    const rows = events.map(event => [
      event.id,
      event.source,
      event.event_type,
      event.timestamp,
      JSON.stringify(event.payload),
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `telemetry_events_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const sources = Array.from(new Set(events.map(e => e.source)));
  const eventTypes = Array.from(new Set(events.map(e => e.event_type)));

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
                <h1 className="text-2xl font-bold">Telemetry Explorer</h1>
                <p className="text-muted-foreground">Unified view of security telemetry from all sources</p>
              </div>
              <Button onClick={exportCSV} className="gap-2">
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
            </div>

            {/* Filters */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  Filters
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Source</label>
                    <select
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={filters.source}
                      onChange={(e) => setFilters({ ...filters, source: e.target.value })}
                    >
                      <option value="">All Sources</option>
                      {sources.map(source => (
                        <option key={source} value={source}>{source}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Event Type</label>
                    <select
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={filters.event_type}
                      onChange={(e) => setFilters({ ...filters, event_type: e.target.value })}
                    >
                      <option value="">All Types</option>
                      {eventTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Start Date</label>
                    <Input
                      type="datetime-local"
                      value={filters.startDate}
                      onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">End Date</label>
                    <Input
                      type="datetime-local"
                      value={filters.endDate}
                      onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <label className="text-sm font-medium mb-1 block">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search events..."
                      value={filters.search}
                      onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                      className="pl-10"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Events Table */}
            <Card>
              <CardHeader>
                <CardTitle>Events ({events.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="text-center py-8">Loading...</div>
                ) : events.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">No events found</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">Source</th>
                          <th className="text-left p-2">Type</th>
                          <th className="text-left p-2">Timestamp</th>
                          <th className="text-left p-2">Details</th>
                        </tr>
                      </thead>
                      <tbody>
                        {events.map(event => (
                          <tr key={event.id} className="border-b hover:bg-muted/50">
                            <td className="p-2">
                              <Badge variant="outline">{event.source}</Badge>
                            </td>
                            <td className="p-2">{event.event_type}</td>
                            <td className="p-2 text-sm text-muted-foreground">
                              {new Date(event.timestamp).toLocaleString()}
                            </td>
                            <td className="p-2">
                              <details className="cursor-pointer">
                                <summary className="text-sm text-muted-foreground">View payload</summary>
                                <pre className="mt-2 text-xs bg-muted p-2 rounded overflow-auto max-h-48">
                                  {JSON.stringify(event.payload, null, 2)}
                                </pre>
                              </details>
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

export default TelemetryExplorer;

