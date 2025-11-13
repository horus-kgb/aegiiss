/**
 * Environment variable validation and access
 * Ensures all required environment variables are present at runtime
 */

interface EnvConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  runnerUrl?: string;
  runnerKey?: string;
  nodeEnv: string;
}

const requiredEnvVars = {
  VITE_SUPABASE_URL: 'Supabase URL',
  VITE_SUPABASE_ANON_KEY: 'Supabase Anonymous Key',
  VITE_SUPABASE_PUBLISHABLE_KEY: 'Supabase Anonymous Key (alternative)',
} as const;

// Optional environment variables (documented for reference)
// These are checked in getEnvConfig but don't throw errors if missing
// const optionalEnvVars = {
//   VITE_RUNNER_URL: 'Runner URL',
//   VITE_RUNNER_KEY: 'Runner API Key',
//   NODE_ENV: 'Node Environment',
// } as const;

/**
 * Validates that all required environment variables are present
 * Throws an error with helpful message if any are missing
 */
function validateEnv(): void {
  const missing: string[] = [];

  // Check for Supabase URL
  if (!import.meta.env.VITE_SUPABASE_URL) {
    missing.push('Supabase URL (VITE_SUPABASE_URL)');
  }

  // Check for Supabase key (support both naming conventions)
  const hasAnonKey = !!import.meta.env.VITE_SUPABASE_ANON_KEY;
  const hasPublishableKey = !!import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  
  if (!hasAnonKey && !hasPublishableKey) {
    missing.push('Supabase Anonymous Key (VITE_SUPABASE_ANON_KEY or VITE_SUPABASE_PUBLISHABLE_KEY)');
  }

  if (missing.length > 0) {
    const examples = Object.entries(requiredEnvVars).map(([key]) => `${key}=your_value_here`).join('\n');
    const errorMessage = `Missing required environment variables:\n${missing.map(v => `  - ${v}`).join('\n')}\n\nExample .env.local format:\n${examples}\n\nPlease check your .env file or environment configuration.`;
    throw new Error(errorMessage);
  }
}

/**
 * Get and validate environment configuration
 * Call this once at application startup
 */
export function getEnvConfig(): EnvConfig {
  validateEnv();

  return {
    supabaseUrl: import.meta.env.VITE_SUPABASE_URL,
    supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '',
    runnerUrl: import.meta.env.VITE_RUNNER_URL,
    runnerKey: import.meta.env.VITE_RUNNER_KEY,
    nodeEnv: import.meta.env.NODE_ENV || import.meta.env.MODE || 'development',
  };
}

/**
 * Check if running in development mode
 */
export function isDev(): boolean {
  return import.meta.env.DEV || import.meta.env.MODE === 'development';
}

/**
 * Check if running in production mode
 */
export function isProd(): boolean {
  return import.meta.env.PROD || import.meta.env.MODE === 'production';
}

// Export individual getters for convenience
export const env = {
  get supabaseUrl() {
    return import.meta.env.VITE_SUPABASE_URL;
  },
  get supabaseAnonKey() {
    return import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  },
  get runnerUrl() {
    return import.meta.env.VITE_RUNNER_URL;
  },
  get runnerKey() {
    return import.meta.env.VITE_RUNNER_KEY;
  },
  get nodeEnv() {
    return import.meta.env.NODE_ENV || import.meta.env.MODE || 'development';
  },
};

