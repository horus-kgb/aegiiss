import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { 
  Bell, 
  Search, 
  AlertTriangle, 
  Shield, 
  Activity,
  Settings,
  User,
  LogOut,
  Menu,
  CheckCircle2,
  Loader2,
  WifiOff
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "@/hooks/useNotifications";
import { formatDistanceToNow } from "date-fns";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useRunnerHealth } from "@/hooks/useRunnerHealth";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

interface HeaderProps {
  onMenuToggle?: () => void;
}

export function Header({ onMenuToggle }: HeaderProps) {
  const { user, signOut } = useAuth();
  const { data: profile } = useProfile();
  const navigate = useNavigate();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const { snapshot: runnerHealth, isLoading: runnerHealthLoading, isError: runnerHealthError, runnerConfigured } = useRunnerHealth();

  type RunnerDisplayStatus = 'ok' | 'degraded' | 'down' | 'checking' | 'not-configured' | 'unknown';
  const runnerStatusMeta: Record<RunnerDisplayStatus, { label: string; className: string; icon: LucideIcon }> = {
    ok: { label: 'Operational', className: 'border-success/40 text-success bg-success/10', icon: CheckCircle2 },
    degraded: { label: 'Degraded', className: 'border-warning/40 text-warning bg-warning/10', icon: AlertTriangle },
    down: { label: 'Unavailable', className: 'border-destructive/40 text-destructive bg-destructive/10', icon: WifiOff },
    checking: { label: 'Checking', className: 'border-border/60 text-muted-foreground bg-muted/30', icon: Loader2 },
    'not-configured': { label: 'Not Configured', className: 'border-border/60 text-muted-foreground bg-muted/20', icon: WifiOff },
    unknown: { label: 'Unknown', className: 'border-border/60 text-muted-foreground bg-muted/20', icon: AlertTriangle },
  };

  const getRunnerStatus = (): RunnerDisplayStatus => {
    if (!runnerConfigured) return 'not-configured';
    if (runnerHealthLoading && !runnerHealth) return 'checking';
    if (runnerHealthError) return 'down';
    if (runnerHealth?.status) return runnerHealth.status;
    return 'unknown';
  };

  const runnerStatus = getRunnerStatus();
  const RunnerStatusIcon = runnerStatusMeta[runnerStatus].icon;
  const degradedComponent = runnerHealth
    ? (['redis', 'docker', 'supabase'] as const).find((key) => runnerHealth[key].status !== 'ok')
    : undefined;
  const degradedLabel = degradedComponent
    ? `${degradedComponent.charAt(0).toUpperCase()}${degradedComponent.slice(1)}`
    : null;
  const runnerLabel =
    runnerStatus === 'degraded' && degradedLabel
      ? `Degraded (${degradedLabel})`
      : runnerStatusMeta[runnerStatus].label;
  const queueSummary = runnerHealth?.queue
    ? `Q:${runnerHealth.queue.waiting ?? 0}/${runnerHealth.queue.active ?? 0}`
    : undefined;
  const runnerTooltip = runnerHealth
    ? `Redis: ${runnerHealth.redis.status}, Docker: ${runnerHealth.docker.status}, Supabase: ${runnerHealth.supabase.status}`
    : undefined;

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };
  const envLabel = import.meta.env.DEV ? 'Dev' : 'Prod';
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/95 backdrop-blur-sm supports-[backdrop-filter]:bg-background/60">
      <div className="w-full bg-card/30 border-b border-border/30 text-xs text-muted-foreground">
        <div className="container px-6 py-2 flex items-center gap-3">
          <Badge variant="outline" className="h-5 px-2">Env: {envLabel}</Badge>
          <Badge variant="outline" className="h-5 px-2 capitalize">Role: {profile?.role || 'viewer'}</Badge>
          <Badge 
            variant="outline" 
            title={runnerTooltip}
            className={`h-5 px-2 flex items-center gap-1 ${runnerStatusMeta[runnerStatus].className}`}
          >
            <RunnerStatusIcon className={`h-3.5 w-3.5 ${runnerStatus === 'checking' ? 'animate-spin' : ''}`} />
            <span className="text-[11px] font-medium">Runner: {runnerLabel}</span>
            {queueSummary && <span className="text-[10px] text-muted-foreground/80">{queueSummary}</span>}
          </Badge>
        </div>
      </div>
      <div className="container flex h-16 items-center justify-between px-6">
        
        {/* Left Section */}
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon-sm" 
            className="lg:hidden"
            onClick={onMenuToggle}
            aria-label="Toggle sidebar menu"
          >
            <Menu className="h-4 w-4" />
          </Button>
          
          {/* Search */}
          <div className="relative w-80 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="Search jobs, findings, artifacts... (⌘K)"
              className="pl-10 bg-muted/50 border-border/50 focus:border-primary/50 transition-all"
              aria-label="Global search"
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                  e.preventDefault();
                  // Command palette will be triggered here
                }
              }}
            />
            <kbd className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none hidden sm:inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
              <span className="text-xs">⌘</span>K
            </kbd>
          </div>

          {/* Brand Tagline */}
          <span className="hidden xl:inline-block text-[10px] tracking-widest text-muted-foreground/80 uppercase">
            Aegis: All Blades, One Shield
          </span>
        </div>

        {/* Center Section - Quick Stats */}
        <div className="hidden lg:flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-success" />
            <span className="text-sm text-muted-foreground">Jobs:</span>
            <Badge variant="outline" className="text-success border-success/30">
              12 Active
            </Badge>
          </div>
          
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-warning" />
            <span className="text-sm text-muted-foreground">Alerts:</span>
            <Badge variant="outline" className="text-warning border-warning/30">
              3 High
            </Badge>
          </div>
          
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            <span className="text-sm text-muted-foreground">Coverage:</span>
            <Badge variant="outline" className="text-primary border-primary/30">
              87%
            </Badge>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <ThemeToggle />
          
          {/* Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative" aria-label="Open notifications">
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -right-1 -top-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
                  >
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-96 p-0">
              <div className="flex items-center justify-between px-4 py-3 border-b">
                <DropdownMenuLabel className="p-0 flex items-center gap-2">
                  Notifications
                  {unreadCount > 0 && (
                    <Badge variant="secondary" className="text-xs">
                      {unreadCount} new
                    </Badge>
                  )}
                </DropdownMenuLabel>
                {unreadCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      markAllAsRead();
                    }}
                  >
                    Mark all read
                  </Button>
                )}
              </div>
              <DropdownMenuSeparator className="m-0" />
              <ScrollArea className="h-[400px]">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 px-4">
                    <Bell className="h-12 w-12 text-muted-foreground/40 mb-3" />
                    <p className="text-sm font-medium text-muted-foreground mb-1">No notifications</p>
                    <p className="text-xs text-muted-foreground text-center">
                      You'll see notifications here when jobs complete or findings are detected.
                    </p>
                  </div>
                ) : (
                  <div className="py-1">
                    {notifications.map((notification) => {
                      const severityColors = {
                        error: 'bg-destructive',
                        warning: 'bg-warning',
                        success: 'bg-success',
                        info: 'bg-info',
                      };
                      const severityColor = severityColors[notification.severity] || 'bg-muted';

                      return (
                        <DropdownMenuItem
                          key={notification.id}
                          className={`
                            flex items-start gap-3 p-3 cursor-pointer
                            ${!notification.read ? 'bg-muted/50' : ''}
                            hover:bg-muted
                          `}
                          onClick={(e) => {
                            e.preventDefault();
                            markAsRead(notification.id);
                            if (notification.actionUrl) {
                              navigate(notification.actionUrl);
                            }
                          }}
                        >
                          <div className={`h-2 w-2 rounded-full ${severityColor} mt-2 shrink-0 ${notification.read ? 'opacity-50' : ''}`}></div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <div className={`text-sm font-medium ${notification.read ? 'text-muted-foreground' : ''}`}>
                                {notification.title}
                              </div>
                              {!notification.read && (
                                <div className="h-2 w-2 rounded-full bg-primary shrink-0 mt-1.5"></div>
                              )}
                            </div>
                            <div className={`text-xs ${notification.read ? 'text-muted-foreground/80' : 'text-muted-foreground'} mb-1`}>
                              {notification.message}
                            </div>
                            <div className="text-xs text-muted-foreground/60">
                              {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                            </div>
                          </div>
                        </DropdownMenuItem>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
              {notifications.length > 0 && (
                <>
                  <DropdownMenuSeparator className="m-0" />
                  <div className="px-4 py-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full text-xs"
                      onClick={() => navigate('/jobs')}
                    >
                      View All Jobs
                    </Button>
                  </div>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-9 w-9 rounded-full" aria-label="Open user menu">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={profile?.avatar_url || ""} />
                  <AvatarFallback>
                    {profile?.display_name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{profile?.display_name || user?.email}</p>
                  <p className="text-xs leading-none text-muted-foreground capitalize">
                    {profile?.role || 'viewer'}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={(e) => { e.preventDefault(); navigate('/profile'); }}>
                <User className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={(e) => { e.preventDefault(); navigate('/settings'); }}>
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive"
                onSelect={(e) => {
                  e.preventDefault();
                  void handleSignOut();
                }}
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Sign out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}