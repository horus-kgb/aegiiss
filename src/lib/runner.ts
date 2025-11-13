export interface RunnerRequest {
  jobId: string;
  tool: string;
  parameters: Record<string, unknown>;
}

export async function triggerExternalRunner(payload: RunnerRequest): Promise<boolean> {
  const runnerUrl = import.meta.env.VITE_RUNNER_URL as string | undefined;
  const runnerKey = import.meta.env.VITE_RUNNER_KEY as string | undefined;
  if (!runnerUrl) return false;
  try {
    const res = await fetch(`${runnerUrl.replace(/\/$/, '')}/run`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(runnerKey ? { 'x-api-key': runnerKey } : {})
      },
      body: JSON.stringify(payload)
    });
    return res.ok;
  } catch {
    return false;
  }
}


