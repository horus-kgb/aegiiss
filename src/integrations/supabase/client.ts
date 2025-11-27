import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';
import { getEnvConfig } from '@/lib/env';

// Validate environment variables at module load time
let envConfig: ReturnType<typeof getEnvConfig>;
try {
  envConfig = getEnvConfig();
} catch (error) {
  // In development, show helpful error message
  if (import.meta.env.DEV) {
    console.error('%c❌ Environment Configuration Error', 'color: red; font-weight: bold; font-size: 16px;');
    console.error(error);
    console.error('\n📝 Please create a .env file with the required variables.');
    console.error('   See .env.example for reference.\n');
  }
  throw error;
}

const SUPABASE_URL = envConfig.supabaseUrl;
const SUPABASE_ANON_KEY = envConfig.supabaseAnonKey;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  const missingVars = [];
  if (!SUPABASE_URL) missingVars.push('VITE_SUPABASE_URL');
  if (!SUPABASE_ANON_KEY) missingVars.push('VITE_SUPABASE_ANON_KEY or VITE_SUPABASE_PUBLISHABLE_KEY');
  
  throw new Error(
    `Supabase configuration is missing. Missing: ${missingVars.join(', ')}\n\n` +
    `Please check your .env.local file and ensure these variables are set:\n` +
    `- VITE_SUPABASE_URL=https://your-project.supabase.co\n` +
    `- VITE_SUPABASE_ANON_KEY=your-anon-key\n` +
    `\nOr use VITE_SUPABASE_PUBLISHABLE_KEY instead of VITE_SUPABASE_ANON_KEY`
  );
}

if (SUPABASE_ANON_KEY.trim().length === 0) {
  throw new Error(
    'Supabase API key is empty. Please set VITE_SUPABASE_ANON_KEY or VITE_SUPABASE_PUBLISHABLE_KEY in your .env.local file.'
  );
}

// Import the supabase client like this:
// import { supabase } from "@/integrations/supabase/client";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  },
  db: {
    schema: 'public',
  },
  global: {
    fetch: (url, options = {}) => {
      // Convert headers to Headers object if needed
      const existingHeaders = options.headers instanceof Headers 
        ? options.headers 
        : new Headers(options.headers || {});
      
      // Ensure API key is included (Supabase client should add this, but ensure it's there)
      if (!existingHeaders.has('apikey')) {
        existingHeaders.set('apikey', SUPABASE_ANON_KEY);
      }
      
      // Ensure Authorization header if not present
      if (!existingHeaders.has('Authorization')) {
        existingHeaders.set('Authorization', `Bearer ${SUPABASE_ANON_KEY}`);
      }
      
      return fetch(url, {
        ...options,
        headers: existingHeaders,
      }).catch((error) => {
        // Provide more helpful error message for network errors
        if (error instanceof TypeError && error.message.includes('fetch')) {
          console.error('Network error connecting to Supabase:', {
            url: SUPABASE_URL,
            error: error.message
          });
          throw new Error(`Failed to connect to Supabase at ${SUPABASE_URL}. Please check your network connection and verify the Supabase URL is correct.`);
        }
        throw error;
      });
    },
  },
});