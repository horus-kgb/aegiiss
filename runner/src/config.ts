/**
 * Configuration management for Tool Runner
 * Loads environment variables and provides typed config access
 */

import { z } from 'zod';
import dotenv from 'dotenv';
import { resolve } from 'path';

// Load environment variables from .env file (if it exists)
// Try multiple locations: runner/.env, ../.env.local, ../.env
const envPaths = [
  resolve(process.cwd(), '.env'),
  resolve(process.cwd(), '..', '.env.local'),
  resolve(process.cwd(), '..', '.env'),
];

for (const envPath of envPaths) {
  const result = dotenv.config({ path: envPath });
  if (!result.error) {
    // Successfully loaded a .env file
    break;
  }
}

// Environment variable schema
const envSchema = z.object({
  // Supabase configuration
  SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_KEY: z.string().min(1), // Service role key for full DB access
  
  // Redis/BullMQ configuration
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.union([z.string().transform(Number), z.number()]).transform(Number).default(6379),
  REDIS_PASSWORD: z.string().optional(),
  
  // Docker configuration
  DOCKER_SOCKET_PATH: z.string().default('/var/run/docker.sock'),
  
  // Storage configuration
  SUPABASE_STORAGE_BUCKET: z.string().default('artifacts'),
  
  // Runner configuration
  RUNNER_API_KEY: z.string().optional(),
  RUNNER_PORT: z.union([z.string().transform(Number), z.number()]).transform(Number).default(3001),
  RUNNER_ALLOWED_ORIGINS: z.string().default('http://localhost:8080,http://localhost:4173,http://localhost:5173'),
  WORKER_CONCURRENCY: z.union([z.string().transform(Number), z.number()]).transform(Number).default(5),
  JOB_TIMEOUT_MS: z.union([z.string().transform(Number), z.number()]).transform(Number).default(900000), // 15 minutes default
  JOB_MAX_ATTEMPTS: z.union([z.string().transform(Number), z.number()]).transform(Number).default(3),
  
  // Authorization secret for HMAC signing (required for authorization artifacts)
  ORG_SECRET_KEY: z.string().min(32, 'Secret key must be at least 32 characters for security'),
  
  // Logging
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  
  // Node environment
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

type EnvConfig = z.infer<typeof envSchema>;

let config: EnvConfig;

/**
 * Initialize and validate configuration from environment variables
 */
export function loadConfig(): EnvConfig {
  if (config) {
    return config;
  }

  try {
    // Parse environment variables, with fallback to VITE_ prefixed vars for convenience
    const env = {
      ...process.env,
      // Allow using VITE_SUPABASE_URL as fallback for SUPABASE_URL
      SUPABASE_URL: process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL,
    };
    
    config = envSchema.parse(env);
    return config;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const missing = error.errors.map(e => {
        const field = e.path.join('.');
        let message = e.message;
        // Provide helpful hints for missing variables
        if (field === 'SUPABASE_URL' && !process.env.SUPABASE_URL && process.env.VITE_SUPABASE_URL) {
          message += ' (Tip: You can use VITE_SUPABASE_URL, but SUPABASE_URL is preferred)';
        }
        return `${field}: ${message}`;
      }).join('\n');
      throw new Error(`Configuration validation failed:\n${missing}\n\nPlease ensure these variables are set in your .env file or environment.`);
    }
    throw error;
  }
}

/**
 * Get configuration (loads if not already loaded)
 */
export function getConfig(): EnvConfig {
  if (!config) {
    return loadConfig();
  }
  return config;
}

// Export convenience getters
export const getSupabaseUrl = () => getConfig().SUPABASE_URL;
export const getSupabaseServiceKey = () => getConfig().SUPABASE_SERVICE_KEY;
export const getRedisConfig = () => ({
  host: getConfig().REDIS_HOST,
  port: getConfig().REDIS_PORT,
  password: getConfig().REDIS_PASSWORD,
});
export const getDockerSocketPath = () => getConfig().DOCKER_SOCKET_PATH;
export const getStorageBucket = () => getConfig().SUPABASE_STORAGE_BUCKET;
export const getRunnerPort = () => getConfig().RUNNER_PORT;
export const getRunnerAllowedOrigins = () => getConfig().RUNNER_ALLOWED_ORIGINS;
export const getWorkerConcurrency = () => getConfig().WORKER_CONCURRENCY;
export const getJobTimeout = () => getConfig().JOB_TIMEOUT_MS;
export const getJobMaxAttempts = () => getConfig().JOB_MAX_ATTEMPTS;
export const getLogLevel = () => getConfig().LOG_LEVEL;
export const getOrgSecretKey = () => getConfig().ORG_SECRET_KEY;









