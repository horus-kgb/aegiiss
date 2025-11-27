import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useJobs } from './useJobs';

export interface Notification {
  id: string;
  type: 'job_completed' | 'job_failed' | 'finding_critical' | 'finding_high' | 'job_started';
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'error' | 'success';
  read: boolean;
  createdAt: string;
  relatedId?: string; // job_id or finding_id
  relatedType?: 'job' | 'finding';
  actionUrl?: string; // URL to navigate when clicked
}

export const useNotifications = () => {
  const { user } = useAuth();
  const { data: jobs } = useJobs();
  const queryClient = useQueryClient();

  // Generate notifications from jobs and findings
  const query = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      if (!user || !jobs) return [];

      const notifications: Notification[] = [];
      const now = new Date();
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      // Process jobs for notifications
      for (const job of jobs) {
        const jobCreatedAt = new Date(job.created_at);
        const jobUpdatedAt = new Date(job.updated_at);

        // Only process recent jobs (last 24 hours)
        if (jobUpdatedAt < oneDayAgo) continue;

        // Job completed
        if (job.status === 'completed' && job.completed_at) {
          const completedAt = new Date(job.completed_at);
          if (completedAt >= oneDayAgo) {
            notifications.push({
              id: `job-completed-${job.id}`,
              type: 'job_completed',
              title: 'Job Completed',
              message: `${job.tool} scan on ${job.target} completed successfully`,
              severity: 'success',
              read: false,
              createdAt: job.completed_at,
              relatedId: job.id,
              relatedType: 'job',
              actionUrl: `/jobs?job=${job.id}`,
            });
          }
        }

        // Job failed
        if (job.status === 'failed') {
          notifications.push({
            id: `job-failed-${job.id}`,
            type: 'job_failed',
            title: 'Job Failed',
            message: `${job.tool} scan on ${job.target} failed`,
            severity: 'error',
            read: false,
            createdAt: job.updated_at,
            relatedId: job.id,
            relatedType: 'job',
            actionUrl: `/jobs?job=${job.id}`,
          });
        }

        // Job started (only for very recent jobs)
        if (job.status === 'running' && job.started_at) {
          const startedAt = new Date(job.started_at);
          const minutesAgo = (now.getTime() - startedAt.getTime()) / (1000 * 60);
          if (minutesAgo < 5) {
            notifications.push({
              id: `job-started-${job.id}`,
              type: 'job_started',
              title: 'Job Started',
              message: `${job.tool} scan on ${job.target} has started`,
              severity: 'info',
              read: false,
              createdAt: job.started_at,
              relatedId: job.id,
              relatedType: 'job',
              actionUrl: `/jobs?job=${job.id}`,
            });
          }
        }
      }

      // Fetch recent findings for critical/high severity notifications
      const { data: recentFindings, error: findingsError } = await supabase
        .from('findings')
        .select('*, jobs(id, tool_name, target, created_at)')
        .in('severity', ['critical', 'high'])
        .gte('created_at', oneDayAgo.toISOString())
        .order('created_at', { ascending: false })
        .limit(10);

      if (recentFindings && !findingsError) {
        for (const finding of recentFindings) {
          const job = finding.jobs as any;
          const severity = finding.severity as 'critical' | 'high';
          
          notifications.push({
            id: `finding-${severity}-${finding.id}`,
            type: severity === 'critical' ? 'finding_critical' : 'finding_high',
            title: `${severity.charAt(0).toUpperCase() + severity.slice(1)} Severity Finding`,
            message: `${finding.title} detected in ${job?.tool_name || job?.tool || 'scan'} on ${job?.target || 'target'}`,
            severity: severity === 'critical' ? 'error' : 'warning',
            read: false,
            createdAt: finding.created_at,
            relatedId: finding.job_id,
            relatedType: 'job',
            actionUrl: `/jobs?job=${finding.job_id}`,
          });
        }
      }

      // Sort by creation date (newest first)
      return notifications.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    },
    enabled: !!user && !!jobs,
    refetchInterval: 10000, // Refetch every 10 seconds
    staleTime: 0,
  });

  // Mark notification as read
  const markAsRead = useMutation({
    mutationFn: async (notificationId: string) => {
      // Store read state in localStorage (could be moved to database later)
      const readNotifications = JSON.parse(
        localStorage.getItem('readNotifications') || '[]'
      ) as string[];
      if (!readNotifications.includes(notificationId)) {
        readNotifications.push(notificationId);
        localStorage.setItem('readNotifications', JSON.stringify(readNotifications));
      }
      return notificationId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  // Mark all as read
  const markAllAsRead = useMutation({
    mutationFn: async () => {
      const notifications = query.data || [];
      const readNotifications = notifications.map(n => n.id);
      localStorage.setItem('readNotifications', JSON.stringify(readNotifications));
      return readNotifications;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  // Get read state from localStorage
  const getReadState = (notificationId: string): boolean => {
    if (typeof window === 'undefined') return false;
    const readNotifications = JSON.parse(
      localStorage.getItem('readNotifications') || '[]'
    ) as string[];
    return readNotifications.includes(notificationId);
  };

  // Mark notifications as read based on localStorage
  const notificationsWithReadState = (query.data || []).map(notification => ({
    ...notification,
    read: getReadState(notification.id),
  }));

  const unreadCount = notificationsWithReadState.filter(n => !n.read).length;

  return {
    notifications: notificationsWithReadState,
    unreadCount,
    isLoading: query.isLoading,
    markAsRead: markAsRead.mutate,
    markAllAsRead: markAllAsRead.mutate,
    isMarkingAsRead: markAsRead.isPending,
  };
};

