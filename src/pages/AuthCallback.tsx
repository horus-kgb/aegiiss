import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const AuthCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState("Verifying your email...");

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // If Supabase sent a `code` (email confirmation or magic link), exchange for a session
        const hasCode = Boolean(searchParams.get("code"));
        if (hasCode) {
          // @ts-expect-error: exchangeCodeForSession accepts the full URL in recent @supabase/supabase-js versions
          const { error } = await supabase.auth.exchangeCodeForSession(window.location.href);
          if (error) {
            setMessage("Verification failed. Please try signing in.");
            setTimeout(() => navigate("/auth"), 1200);
            return;
          }
          setMessage("Email verified. Redirecting...");
          setTimeout(() => navigate("/"), 800);
          return;
        }

        // Fallback: if user is already logged in, go home; otherwise go to /auth
        const { data } = await supabase.auth.getSession();
        if (data.session) {
          navigate("/");
        } else {
          setMessage("No verification code found. Redirecting to sign in...");
          setTimeout(() => navigate("/auth"), 800);
        }
      } catch (e) {
        setMessage("Unexpected error. Redirecting to sign in...");
        setTimeout(() => navigate("/auth"), 800);
      }
    };

    handleCallback();
  }, [navigate, searchParams]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Authentication</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-muted-foreground">{message}</div>
          <Button variant="outline" onClick={() => navigate("/auth")}>Go to Sign In</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default AuthCallback;


