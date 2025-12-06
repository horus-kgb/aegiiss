/**
 * API Client for AEGIS Backend
 * Centralized API configuration and helpers
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export class APIError extends Error {
  constructor(
    message: string,
    public status?: number,
    public response?: any
  ) {
    super(message);
    this.name = "APIError";
  }
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: response.statusText }));
    throw new APIError(
      error.detail || error.message || "API request failed",
      response.status,
      error
    );
  }

  return response.json();
}

export const api = {
  // AI Module
  ai: {
    copilot: {
      sendMessage: (message: string, context?: Record<string, any>) =>
        apiRequest("/api/ai/copilot/message", {
          method: "POST",
          body: JSON.stringify({ message, context }),
        }),
    },
    anomaly: {
      analyze: (logs: string, threshold = 0.7) =>
        apiRequest("/api/ai/anomaly-detector/analyze", {
          method: "POST",
          body: JSON.stringify({ logs, threshold }),
        }),
      upload: async (file: File) => {
        const formData = new FormData();
        formData.append("file", file);
        const response = await fetch(`${API_BASE_URL}/api/ai/anomaly-detector/upload`, {
          method: "POST",
          body: formData,
        });
        if (!response.ok) throw new APIError("Upload failed", response.status);
        return response.json();
      },
    },
    report: {
      generate: (format: string, options: Record<string, any> = {}) =>
        apiRequest("/api/ai/report-writer/generate", {
          method: "POST",
          body: JSON.stringify({ format, ...options }),
        }),
      download: (reportId: string, format: string) =>
        `${API_BASE_URL}/api/ai/report-writer/${reportId}/download/${format}`,
    },
  },

  // Threat Intelligence
  threatIntel: {
    ip: (ip: string) =>
      apiRequest("/api/threat-intel/ip", {
        method: "POST",
        body: JSON.stringify({ ip }),
      }),
    ioc: (ioc: string, iocType?: string) =>
      apiRequest("/api/threat-intel/ioc", {
        method: "POST",
        body: JSON.stringify({ ioc, iocType }),
      }),
    geoip: (ip: string) =>
      apiRequest(`/api/threat-intel/geoip/${ip}`),
    feeds: () =>
      apiRequest("/api/threat-intel/feeds"),
  },

  // Pentest
  pentest: {
    nmap: (target: string, scanType = "syn", ports?: string) =>
      apiRequest("/api/pentest/nmap", {
        method: "POST",
        body: JSON.stringify({ target, scanType, ports }),
      }),
    headers: (url: string) =>
      apiRequest("/api/pentest/headers", {
        method: "POST",
        body: JSON.stringify({ url }),
      }),
    tls: (host: string, port = 443) =>
      apiRequest("/api/pentest/tls", {
        method: "POST",
        body: JSON.stringify({ host, port }),
      }),
    auth: (target: string, method = "GET") =>
      apiRequest("/api/pentest/auth-test", {
        method: "POST",
        body: JSON.stringify({ target, method }),
      }),
  },

  // SQL Injection
  sqli: {
    test: (payload: string, target?: string) =>
      apiRequest("/api/sqli/run", {
        method: "POST",
        body: JSON.stringify({ payload, target }),
      }),
  },

  // Phishing
  phishing: {
    templates: {
      list: () => apiRequest("/api/phishing/templates"),
      get: (id: string) => apiRequest(`/api/phishing/templates/${id}`),
      create: (template: any) =>
        apiRequest("/api/phishing/templates", {
          method: "POST",
          body: JSON.stringify(template),
        }),
    },
    landingPages: {
      list: () => apiRequest("/api/phishing/landing-pages"),
      create: (page: any) =>
        apiRequest("/api/phishing/landing-pages", {
          method: "POST",
          body: JSON.stringify(page),
        }),
    },
    campaigns: {
      list: () => apiRequest("/api/phishing/campaigns"),
      get: (id: string) => apiRequest(`/api/phishing/campaigns/${id}`),
      create: (campaign: any) =>
        apiRequest("/api/phishing/campaigns", {
          method: "POST",
          body: JSON.stringify(campaign),
        }),
      track: (id: string, event: string) =>
        apiRequest(`/api/phishing/campaigns/${id}/track/${event}`, {
          method: "POST",
        }),
    },
  },

  // WiFi
  wifi: {
    scan: (interfaceName?: string) =>
      apiRequest("/api/wifi/scan", {
        method: "POST",
        body: JSON.stringify({ interface: interfaceName }),
      }),
    handshake: (interfaceName: string, bssid: string) =>
      apiRequest("/api/wifi/handshake", {
        method: "POST",
        body: JSON.stringify({ interface: interfaceName, bssid }),
      }),
    wordlist: (handshakeFile: string, wordlist?: string[]) =>
      apiRequest("/api/wifi/wordlist-test", {
        method: "POST",
        body: JSON.stringify({ handshakeFile, wordlist }),
      }),
    channels: (interfaceName: string) =>
      apiRequest("/api/wifi/channels", {
        method: "POST",
        body: JSON.stringify({ interface: interfaceName }),
        body: JSON.stringify({ interface }),
      }),
  },

  // Guardian
  guardian: {
    analyze: (ip: string, path: string, method = "GET", headers?: Record<string, string>) =>
      apiRequest("/api/guardian/analysis", {
        method: "POST",
        body: JSON.stringify({ ip, path, method, headers }),
      }),
    logs: (agentId?: string, limit = 100) =>
      apiRequest(`/api/guardian/logs?${agentId ? `agentId=${agentId}&` : ""}limit=${limit}`),
    remediation: (agentId?: string) =>
      apiRequest(`/api/guardian/remediation${agentId ? `?agentId=${agentId}` : ""}`),
  },

  // Strike
  strike: {
    spray: (playbookId: string, parameters: Record<string, any> = {}) =>
      apiRequest("/api/strike/spray", {
        method: "POST",
        body: JSON.stringify({ playbookId, parameters }),
      }),
    bruteforce: (playbookId: string, parameters: Record<string, any> = {}) =>
      apiRequest("/api/strike/bruteforce", {
        method: "POST",
        body: JSON.stringify({ playbookId, parameters }),
      }),
    fuzz: (playbookId: string, parameters: Record<string, any> = {}) =>
      apiRequest("/api/strike/fuzz", {
        method: "POST",
        body: JSON.stringify({ playbookId, parameters }),
      }),
    subdomain: (playbookId: string, parameters: Record<string, any> = {}) =>
      apiRequest("/api/strike/subdomain", {
        method: "POST",
        body: JSON.stringify({ playbookId, parameters }),
      }),
    privEsc: (playbookId: string, parameters: Record<string, any> = {}) =>
      apiRequest("/api/strike/priv-esc", {
        method: "POST",
        body: JSON.stringify({ playbookId, parameters }),
      }),
  },

  // Plugins
  plugins: {
    list: (category?: string) =>
      apiRequest(`/api/plugins/list${category ? `?category=${category}` : ""}`),
    install: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch(`${API_BASE_URL}/api/plugins/install`, {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new APIError("Install failed", response.status);
      return response.json();
    },
    remove: (pluginId: string) =>
      apiRequest(`/api/plugins/remove/${pluginId}`, { method: "DELETE" }),
    run: (pluginId: string, parameters: Record<string, any> = {}) =>
      apiRequest(`/api/plugins/run/${pluginId}`, {
        method: "POST",
        body: JSON.stringify(parameters),
      }),
  },

  // SaaS
  saas: {
    teams: {
      list: () => apiRequest("/api/saas/teams"),
      create: (name: string) =>
        apiRequest("/api/saas/teams", {
          method: "POST",
          body: JSON.stringify({ name }),
        }),
    },
    analytics: () => apiRequest("/api/saas/analytics"),
    apiKeys: {
      list: () => apiRequest("/api/saas/api-keys"),
      create: (name: string) =>
        apiRequest("/api/saas/api-keys", {
          method: "POST",
          body: JSON.stringify({ name }),
        }),
      delete: (keyId: string) =>
        apiRequest(`/api/saas/api-keys/${keyId}`, { method: "DELETE" }),
    },
    billing: () => apiRequest("/api/saas/billing"),
  },
};
