// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

serve(async (req) => {
  try {
    const { jobId } = await req.json();
    if (!jobId) {
      return new Response(JSON.stringify({ error: 'jobId required' }), { status: 400 });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const res = await fetch(`${supabaseUrl}/rest/v1/jobs?id=eq.${jobId}`, {
      method: 'PATCH',
      headers: {
        'apikey': serviceRoleKey,
        'Authorization': `Bearer ${serviceRoleKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({ status: 'running', started_at: new Date().toISOString(), progress: 0 })
    });
    if (!res.ok) {
      throw new Error('Failed to mark job running');
    }

    // Simulate processing
    await new Promise((r) => setTimeout(r, 1500));

    const logs = [
      `[${new Date().toISOString()}] Job ${jobId} started`,
      `[${new Date().toISOString()}] Executing tool...`,
      `[${new Date().toISOString()}] Job completed`
    ];

    const completeRes = await fetch(`${supabaseUrl}/rest/v1/jobs?id=eq.${jobId}`, {
      method: 'PATCH',
      headers: {
        'apikey': serviceRoleKey,
        'Authorization': `Bearer ${serviceRoleKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({ status: 'completed', completed_at: new Date().toISOString(), progress: 100, logs: logs.join('\n') })
    });
    if (!completeRes.ok) {
      throw new Error('Failed to complete job');
    }

    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || 'Unknown error' }), { status: 500 });
  }
});


