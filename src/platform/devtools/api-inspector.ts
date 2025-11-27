/**
 * API Inspector
 * 
 * Inspect API calls and responses (development only).
 */

interface APIRequest {
  method: string;
  url: string;
  headers?: HeadersInit;
  body?: unknown;
  timestamp: number;
}

interface APIResponse {
  status: number;
  statusText: string;
  headers?: HeadersInit;
  body?: unknown;
  timestamp: number;
}

interface APICall {
  id: string;
  request: APIRequest;
  response?: APIResponse;
  duration?: number;
  error?: Error;
}

const apiCalls: APICall[] = [];
const maxCalls = 100;

/**
 * Inspect API request
 */
export function inspectRequest(request: APIRequest): string {
  const id = crypto.randomUUID();
  const call: APICall = {
    id,
    request: {
      ...request,
      timestamp: Date.now(),
    },
  };

  apiCalls.push(call);
  if (apiCalls.length > maxCalls) {
    apiCalls.shift();
  }

  if (import.meta.env.DEV) {
    console.log(`[API Inspector] Request ${id}:`, request);
  }

  return id;
}

/**
 * Inspect API response
 */
export function inspectResponse(id: string, response: APIResponse): void {
  const call = apiCalls.find((c) => c.id === id);
  if (!call) {
    return;
  }

  call.response = {
    ...response,
    timestamp: Date.now(),
  };
  call.duration = call.response.timestamp - call.request.timestamp;

  if (import.meta.env.DEV) {
    console.log(`[API Inspector] Response ${id}:`, call.response);
  }
}

/**
 * Inspect API error
 */
export function inspectError(id: string, error: Error): void {
  const call = apiCalls.find((c) => c.id === id);
  if (!call) {
    return;
  }

  call.error = error;

  if (import.meta.env.DEV) {
    console.error(`[API Inspector] Error ${id}:`, error);
  }
}

/**
 * Get all API calls
 */
export function getAllCalls(): APICall[] {
  return [...apiCalls];
}

/**
 * Get API call by ID
 */
export function getCall(id: string): APICall | null {
  return apiCalls.find((c) => c.id === id) || null;
}

/**
 * Clear API calls
 */
export function clearCalls(): void {
  apiCalls.length = 0;
}

/**
 * Export API inspector
 */
export const api = {
  inspect: inspectRequest,
  inspectRequest,
  inspectResponse,
  inspectError,
  getAll: getAllCalls,
  get: getCall,
  clear: clearCalls,
};

