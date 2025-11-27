import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, RefreshCw, Home, Bug } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  chunkLoadError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      chunkLoadError: false,
    };
  }

  private chunkReloadAttempted = false;

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
      chunkLoadError: false,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const isChunkLoadError =
      error?.name === 'ChunkLoadError' ||
      error?.message?.includes('ChunkLoadError') ||
      error?.message?.includes('Failed to fetch dynamically imported module');

    this.setState({
      error,
      errorInfo,
      chunkLoadError: isChunkLoadError,
    });

    // Log error to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }

    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    if (isChunkLoadError && !this.chunkReloadAttempted) {
      this.chunkReloadAttempted = true;
      setTimeout(() => {
        window.location.reload();
      }, 750);
    }

    // Optional: send to Sentry if available without adding hard dependency
    try {
      // @ts-expect-error - Sentry may be injected at runtime
      if (typeof window !== 'undefined' && window.Sentry && window.Sentry.captureException) {
        // @ts-expect-error - Sentry may be injected at runtime
        window.Sentry.captureException(error, { extra: errorInfo });
      }
    } catch (sentryError) {
      // Silently fail if Sentry is not available
      if (process.env.NODE_ENV === 'development') {
        console.debug('Sentry not available:', sentryError);
      }
    }
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
                <AlertTriangle className="h-6 w-6 text-destructive" />
              </div>
              <CardTitle className="text-2xl">Something went wrong</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert variant="destructive">
                <Bug className="h-4 w-4" />
                <AlertDescription>
                  {this.state.chunkLoadError
                    ? 'A required app bundle failed to load, usually because the server restarted or a new build deployed. We are refreshing the page automatically.'
                    : 'An unexpected error occurred. Our team has been notified and is working to fix this issue.'}
                </AlertDescription>
              </Alert>

              {process.env.NODE_ENV === 'development' && this.state.error && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-muted-foreground">Error Details:</h4>
                  <div className="rounded-md bg-muted p-3">
                    <code className="text-sm text-destructive">
                      {this.state.error.message}
                    </code>
                  </div>
                  {this.state.errorInfo && (
                    <div className="rounded-md bg-muted p-3">
                      <pre className="text-xs text-muted-foreground overflow-auto">
                        {this.state.errorInfo.componentStack}
                      </pre>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button onClick={this.handleReset} variant="outline" className="gap-2">
                  <RefreshCw className="h-4 w-4" />
                  Try Again
                </Button>
                <Button onClick={this.handleReload} variant="outline" className="gap-2">
                  <RefreshCw className="h-4 w-4" />
                  Reload Page
                </Button>
                <Button onClick={this.handleGoHome} className="gap-2">
                  <Home className="h-4 w-4" />
                  Go Home
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

// Hook for functional components to handle errors
export const useErrorHandler = () => {
  const handleError = (error: Error, errorInfo?: unknown) => {
    console.error('Error caught by useErrorHandler:', error, errorInfo);
    
    // Optional Sentry bridge
    try {
      // @ts-expect-error - Sentry may be injected at runtime
      if (typeof window !== 'undefined' && window.Sentry && window.Sentry.captureException) {
        // @ts-expect-error - Sentry may be injected at runtime
        window.Sentry.captureException(error, { extra: errorInfo });
      }
    } catch (sentryError) {
      // Silently fail if Sentry is not available
      if (process.env.NODE_ENV === 'development') {
        console.debug('Sentry not available:', sentryError);
      }
    }
  };

  return { handleError };
};

// Higher-order component for wrapping components with error boundary
export const withErrorBoundary = <P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<Props, 'children'>
) => {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;
  
  return WrappedComponent;
};
