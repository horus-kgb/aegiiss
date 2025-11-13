import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
  sessionTimeout: number;
  setSessionTimeout: (timeout: number) => void;
}

// Default session timeout in milliseconds (5 seconds)
const DEFAULT_SESSION_TIMEOUT = 5000;

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  signOut: async () => {},
  sessionTimeout: DEFAULT_SESSION_TIMEOUT,
  setSessionTimeout: () => {},
});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionTimeout, setSessionTimeoutState] = useState<number>(() => {
    const saved = localStorage.getItem('aegis-session-timeout');
    return saved ? parseInt(saved, 10) : DEFAULT_SESSION_TIMEOUT;
  });

  const setSessionTimeout = (timeout: number) => {
    setSessionTimeoutState(timeout);
    localStorage.setItem('aegis-session-timeout', timeout.toString());
  };

  useEffect(() => {
    let isMounted = true;

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!isMounted) return;
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    // Check for existing session with timeout
    const checkSession = async () => {
      try {
        const timeoutPromise = new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error('Session check timeout')), sessionTimeout)
        );
        
        const sessionResult = await Promise.race([
          supabase.auth.getSession(),
          timeoutPromise
        ]);

        if (!isMounted) return;

        const { data: { session }, error } = sessionResult;
        
        if (error) {
          console.error('Error getting session:', error);
          setLoading(false);
          return;
        }

        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      } catch (error) {
        if (!isMounted) return;
        
        // Only log non-timeout errors
        if (error instanceof Error && error.message !== 'Session check timeout') {
          console.error('Unexpected error checking session:', error);
        }
        setLoading(false);
      }
    };

    checkSession();

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [sessionTimeout]);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signOut, sessionTimeout, setSessionTimeout }}>
      {children}
    </AuthContext.Provider>
  );
};