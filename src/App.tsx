import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./hooks/useAuth";
import { useProfile } from "./hooks/useProfile";
import { LabModeProvider } from "./hooks/useLabMode";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { ThemeProvider } from "next-themes";
const Index = lazy(() => import("./pages/Index"));
const Auth = lazy(() => import("./pages/Auth"));
const AuthCallback = lazy(() => import("./pages/AuthCallback"));
const OffensiveTools = lazy(() => import("./pages/OffensiveTools"));
const DefensiveTools = lazy(() => import("./pages/DefensiveTools"));
const Workflows = lazy(() => import("./pages/Workflows"));
const Projects = lazy(() => import("./pages/Projects"));
const Jobs = lazy(() => import("./pages/Jobs"));
const Reports = lazy(() => import("./pages/Reports"));
const Settings = lazy(() => import("./pages/Settings"));
const Reconnaissance = lazy(() => import("./pages/offensive/Reconnaissance"));
const VulnerabilityAssessment = lazy(() => import("./pages/offensive/VulnerabilityAssessment"));
const Exploitation = lazy(() => import("./pages/offensive/Exploitation"));
const PostExploitation = lazy(() => import("./pages/offensive/PostExploitation"));
const Monitoring = lazy(() => import("./pages/defensive/Monitoring"));
const IncidentResponse = lazy(() => import("./pages/defensive/IncidentResponse"));
const ThreatHunting = lazy(() => import("./pages/defensive/ThreatHunting"));
const Forensics = lazy(() => import("./pages/defensive/Forensics"));
const Guardian = lazy(() => import("./pages/defensive/Guardian"));
const Strike = lazy(() => import("./pages/active-defense/Strike"));
const AIAssistant = lazy(() => import("./pages/ai/AIAssistant"));
const ThreatIntel = lazy(() => import("./pages/threat-intel/ThreatIntel"));
const Pentest = lazy(() => import("./pages/pentest/Pentest"));
const SQLInjection = lazy(() => import("./pages/sqli/SQLInjection"));
const PhishingSimulation = lazy(() => import("./pages/phishing/PhishingSimulation"));
const WiFiAssessment = lazy(() => import("./pages/wifi/WiFiAssessment"));
const Plugins = lazy(() => import("./pages/plugins/Plugins"));
const Organization = lazy(() => import("./pages/saas/Organization"));
const NotFound = lazy(() => import("./pages/NotFound"));
const TelemetryExplorer = lazy(() => import("./pages/TelemetryExplorer"));
const DetectionValidation = lazy(() => import("./pages/DetectionValidation"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        // Don't retry on 4xx errors (client errors)
        if (error instanceof Error && 'status' in error) {
          const status = (error as { status?: number }).status;
          if (status && status >= 400 && status < 500) {
            return false;
          }
        }
        // Retry up to 2 times for other errors
        return failureCount < 2;
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: false,
    },
  },
});

const ProtectedRoute = ({ children }: { children: React.ReactNode }): React.ReactElement => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        <div className="ml-4">Loading authentication...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return <>{children}</>;
};

const RoleProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode; allowedRoles: Array<'admin' | 'red' | 'blue' | 'purple' | 'viewer'> }): React.ReactElement => {
  const { user, loading } = useAuth();
  const { data: profile, isLoading } = useProfile();

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        <div className="ml-4">Loading authorization...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (!profile || !allowedRoles.includes(profile.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const App = (): React.ReactElement => (
  <ErrorBoundary>
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <LabModeProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /><div className="ml-4">Loading...</div></div>}>
            <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/" element={
              <ProtectedRoute>
                <Index />
              </ProtectedRoute>
            } />
            <Route path="/offensive" element={
              <RoleProtectedRoute allowedRoles={["admin","red","purple"]}>
                <OffensiveTools />
              </RoleProtectedRoute>
            } />
            <Route path="/defensive" element={
              <RoleProtectedRoute allowedRoles={["admin","blue","purple"]}>
                <DefensiveTools />
              </RoleProtectedRoute>
            } />
            <Route path="/workflows" element={
              <ProtectedRoute>
                <Workflows />
              </ProtectedRoute>
            } />
            <Route path="/projects" element={
              <ProtectedRoute>
                <Projects />
              </ProtectedRoute>
            } />
            <Route path="/jobs" element={
              <ProtectedRoute>
                <Jobs />
              </ProtectedRoute>
            } />
            <Route path="/reports" element={
              <ProtectedRoute>
                <Reports />
              </ProtectedRoute>
            } />
            <Route path="/settings" element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            } />
            <Route path="/offensive/recon" element={
              <ProtectedRoute>
                <Reconnaissance />
              </ProtectedRoute>
            } />
            <Route path="/offensive/vuln" element={
              <ProtectedRoute>
                <VulnerabilityAssessment />
              </ProtectedRoute>
            } />
            <Route path="/offensive/exploit" element={
              <ProtectedRoute>
                <Exploitation />
              </ProtectedRoute>
            } />
            <Route path="/offensive/post-exploit" element={
              <ProtectedRoute>
                <PostExploitation />
              </ProtectedRoute>
            } />
            <Route path="/defensive/monitoring" element={
              <ProtectedRoute>
                <Monitoring />
              </ProtectedRoute>
            } />
            <Route path="/defensive/ir" element={
              <ProtectedRoute>
                <IncidentResponse />
              </ProtectedRoute>
            } />
            <Route path="/defensive/hunting" element={
              <ProtectedRoute>
                <ThreatHunting />
              </ProtectedRoute>
            } />
            <Route path="/defensive/forensics" element={
              <ProtectedRoute>
                <Forensics />
              </ProtectedRoute>
            } />
            <Route path="/defensive/guardian" element={
              <ProtectedRoute>
                <Guardian />
              </ProtectedRoute>
            } />
            <Route path="/active-defense/strike" element={
              <ProtectedRoute>
                <Strike />
              </ProtectedRoute>
            } />
            <Route path="/ai" element={
              <ProtectedRoute>
                <AIAssistant />
              </ProtectedRoute>
            } />
            <Route path="/threat-intel" element={
              <ProtectedRoute>
                <ThreatIntel />
              </ProtectedRoute>
            } />
            <Route path="/pentest" element={
              <ProtectedRoute>
                <Pentest />
              </ProtectedRoute>
            } />
            <Route path="/sqli" element={
              <ProtectedRoute>
                <SQLInjection />
              </ProtectedRoute>
            } />
            <Route path="/phishing" element={
              <ProtectedRoute>
                <PhishingSimulation />
              </ProtectedRoute>
            } />
            <Route path="/wifi" element={
              <ProtectedRoute>
                <WiFiAssessment />
              </ProtectedRoute>
            } />
            <Route path="/plugins" element={
              <ProtectedRoute>
                <Plugins />
              </ProtectedRoute>
            } />
            <Route path="/organization" element={
              <ProtectedRoute>
                <Organization />
              </ProtectedRoute>
            } />
            <Route path="/telemetry" element={
              <ProtectedRoute>
                <TelemetryExplorer />
              </ProtectedRoute>
            } />
            <Route path="/detection-validation" element={
              <ProtectedRoute>
                <DetectionValidation />
              </ProtectedRoute>
            } />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
            </BrowserRouter>
          </TooltipProvider>
        </LabModeProvider>
      </AuthProvider>
    </QueryClientProvider>
    </ThemeProvider>
  </ErrorBoundary>
);

export default App;
