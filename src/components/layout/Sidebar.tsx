import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link, useLocation } from "react-router-dom";
import { useLabMode } from "@/hooks/useLabMode";
import { Logo } from "@/components/Logo";
import { 
  Target, 
  Eye, 
  Workflow, 
  FileText, 
  Settings, 
  Activity,
  Zap,
  Lock,
  Users,
  Database,
  AlertTriangle,
  Home,
  ChevronDown,
  Shield,
  Swords,
  Bot,
  Mail,
  Puzzle,
  Building2
} from "lucide-react";
import { useState } from "react";

interface SidebarProps {
  className?: string;
}

const navigationItems = [
  {
    title: "Dashboard",
    icon: Home,
    href: "/",
    badge: null,
  },
  {
    title: "Projects",
    icon: Database,
    href: "/projects",
    badge: "3",
  },
  {
    title: "Offensive",
    icon: Target,
    href: "/offensive",
    badge: null,
    children: [
      { title: "Reconnaissance", href: "/offensive/recon" },
      { title: "Vulnerability Assessment", href: "/offensive/vuln" },
      { title: "Exploitation", href: "/offensive/exploit", badge: "Lab Only" },
      { title: "Post-Exploitation", href: "/offensive/post-exploit", badge: "Lab Only" },
      { title: "SQL Injection", href: "/sqli" },
      { title: "WiFi Assessment", href: "/wifi" },
      { title: "Penetration Testing", href: "/pentest" },
    ],
  },
  {
    title: "Defensive",
    icon: Shield,
    href: "/defensive",
    badge: "2",
    children: [
      { title: "Monitoring", href: "/defensive/monitoring" },
      { title: "Incident Response", href: "/defensive/ir" },
      { title: "Threat Hunting", href: "/defensive/hunting" },
      { title: "Forensics", href: "/defensive/forensics" },
      { title: "Guardian", href: "/defensive/guardian" },
    ],
  },
  {
    title: "Active Defense",
    icon: Swords,
    href: "/active-defense",
    badge: null,
    children: [
      { title: "Strike", href: "/active-defense/strike" },
    ],
  },
  {
    title: "AI Assistant",
    icon: Bot,
    href: "/ai",
    badge: null,
  },
  {
    title: "Threat Intel",
    icon: Shield,
    href: "/threat-intel",
    badge: null,
  },
  {
    title: "Phishing Sim",
    icon: Mail,
    href: "/phishing",
    badge: "Training Only",
  },
  {
    title: "Workflows",
    icon: Workflow,
    href: "/workflows",
    badge: "5",
  },
  {
    title: "Jobs",
    icon: Activity,
    href: "/jobs",
    badge: "12",
  },
  {
    title: "Reports",
    icon: FileText,
    href: "/reports",
    badge: null,
  },
  {
    title: "Plugins",
    icon: Puzzle,
    href: "/plugins",
    badge: null,
  },
  {
    title: "Organization",
    icon: Building2,
    href: "/organization",
    badge: null,
  },
  {
    title: "Settings",
    icon: Settings,
    href: "/settings",
    badge: null,
  },
];

export function Sidebar({ className }: SidebarProps) {
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const location = useLocation();
  const { isLabModeEnabled, toggleLabMode } = useLabMode();

  const toggleExpanded = (title: string) => {
    setExpandedItems(prev => 
      prev.includes(title) 
        ? prev.filter(item => item !== title)
        : [...prev, title]
    );
  };

  const isActive = (href: string) => {
    return location.pathname === href;
  };

  return (
    <div className={cn(
      "flex h-screen w-64 flex-col bg-sidebar border-r border-sidebar-border",
      className
    )}>
      {/* Logo Header */}
      <div className="flex h-16 items-center justify-center border-b border-sidebar-border px-4">
        <div className="flex items-center gap-3">
          <Logo size="md" showText />
          <span className="ml-2 text-[10px] tracking-widest text-sidebar-foreground/70 uppercase">
            Aegis: All Blades, One Shield
          </span>
        </div>
      </div>

      {/* Status Indicator */}
      <div className="mx-4 mt-4 rounded-lg bg-sidebar-accent p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-success animate-pulse-glow"></div>
            <span className="text-sm font-medium text-sidebar-foreground">System Status</span>
          </div>
          <Badge variant="outline" className="text-xs border-success text-success">
            Operational
          </Badge>
        </div>
        <div className="mt-2 text-xs text-sidebar-foreground/70">
          All services running normally
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-4">
        {navigationItems.map((item) => (
          <div key={item.title}>
            {item.children ? (
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-3 h-10 px-3 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  "pr-2"
                )}
                onClick={() => toggleExpanded(item.title)}
              >
                <item.icon className="h-4 w-4" />
                <span className="flex-1 text-left">{item.title}</span>
                {item.badge && (
                  <Badge 
                    variant={item.badge === "Lab Only" ? "destructive" : "secondary"} 
                    className="text-xs h-5 px-2"
                  >
                    {item.badge}
                  </Badge>
                )}
                <ChevronDown 
                  className={cn(
                    "h-4 w-4 transition-transform",
                    expandedItems.includes(item.title) && "rotate-180"
                  )} 
                />
              </Button>
            ) : (
              <Link to={item.href}>
                <Button
                  variant="ghost"
                  className={cn(
                    "w-full justify-start gap-3 h-10 px-3 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-all duration-200",
                    isActive(item.href) && "bg-sidebar-accent text-sidebar-accent-foreground border-l-2 border-primary"
                  )}
                >
                  <item.icon className={cn("h-4 w-4 transition-transform duration-200", isActive(item.href) && "scale-110")} />
                  <span className="flex-1 text-left font-medium">{item.title}</span>
                  {item.badge && (
                    <Badge 
                      variant={item.badge === "Lab Only" ? "destructive" : "secondary"} 
                      className="text-xs h-5 px-2"
                    >
                      {item.badge}
                    </Badge>
                  )}
                </Button>
              </Link>
            )}
            
            {/* Submenu */}
            {item.children && expandedItems.includes(item.title) && (
              <div className="ml-6 mt-1 space-y-1 animate-in slide-in-from-top-2 duration-200">
                {item.children.map((child) => (
                  <Link key={child.title} to={child.href}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "w-full justify-start gap-3 text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-all duration-200",
                        isActive(child.href) && "bg-sidebar-accent text-sidebar-accent-foreground border-l-2 border-primary"
                      )}
                    >
                      <div className={cn("h-1 w-1 rounded-full bg-sidebar-foreground/40 transition-all", isActive(child.href) && "bg-primary h-1.5 w-1.5")}></div>
                      <span className="flex-1 text-left text-xs font-medium">{child.title}</span>
                      {child.badge && (
                        <Badge variant="destructive" className="text-xs h-4 px-1.5">
                          {child.badge}
                        </Badge>
                      )}
                    </Button>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>

      {/* Lab Mode Toggle */}
      <div className="border-t border-sidebar-border p-4">
        <div className="rounded-lg bg-sidebar-accent p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-warning" />
              <span className="text-sm font-medium text-sidebar-foreground">Lab Mode</span>
            </div>
            <Badge variant="outline" className={cn(
              "text-xs",
              isLabModeEnabled ? "border-success text-success" : "border-warning text-warning"
            )}>
              {isLabModeEnabled ? "Enabled" : "Disabled"}
            </Badge>
          </div>
          <p className="mt-2 text-xs text-sidebar-foreground/70">
            {isLabModeEnabled ? "Destructive tools are accessible" : "Enable to access destructive tools"}
          </p>
          <Button 
            variant={isLabModeEnabled ? "destructive" : "warning"} 
            size="sm" 
            className="w-full mt-2"
            onClick={toggleLabMode}
          >
            <Zap className="h-3 w-3 mr-1" />
            {isLabModeEnabled ? "Disable Lab Mode" : "Enable Lab Mode"}
          </Button>
        </div>
      </div>

      {/* User Info */}
      <div className="border-t border-sidebar-border p-4">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-gradient-primary flex items-center justify-center">
            <Users className="h-4 w-4 text-primary-foreground" />
          </div>
          <div className="flex-1">
            <div className="text-sm font-medium text-sidebar-foreground">Security Analyst</div>
            <div className="text-xs text-sidebar-foreground/60">Purple Team</div>
          </div>
        </div>
      </div>
    </div>
  );
}