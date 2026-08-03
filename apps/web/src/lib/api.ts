const DEFAULT_API_BASE = 'https://apt-anet-integration-toolbox-worker.apt-account.workers.dev';

function resolveApiBase(rawValue?: string) {
  const value = rawValue?.trim();
  if (!value) return DEFAULT_API_BASE;

  // Guard against unresolved template placeholders from deployment docs.
  if (value.includes('<') || value.includes('>') || value.includes('workers-subdomain')) {
    console.warn('Ignoring invalid VITE_API_BASE placeholder value. Falling back to default Worker URL.');
    return DEFAULT_API_BASE;
  }

  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error('Unsupported protocol');
    }
    return value.replace(/\/+$/, '');
  } catch {
    console.warn('Ignoring malformed VITE_API_BASE value. Falling back to default Worker URL.');
    return DEFAULT_API_BASE;
  }
}

export const API_BASE = resolveApiBase(import.meta.env.VITE_API_BASE);

function apiPath(path: string) {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return normalized.startsWith('/api/') ? normalized : `/api${normalized}`;
}

function normalizeResponse(json: any) {
  if (json?.success && json.data && typeof json.data === 'object' && !Array.isArray(json.data)) {
    return { success: true, ...json.data, data: json.data };
  }
  if (json?.success === false && json.error && typeof json.error === 'object') {
    return {
      success: false,
      error: json.error.message || json.error.code || 'Request failed',
      errorEnvelope: json.error,
      details: json.error.details,
    };
  }
  return json;
}

export async function postJSON(path: string, body: unknown, options?: { headers?: Record<string, string> }) {
  const res = await fetch(`${API_BASE}${apiPath(path)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    body: JSON.stringify(body),
    credentials: 'omit'
  })
  if (!res.ok) {
    try {
      const json = await res.json()
      return normalizeResponse(json)
    } catch {
      throw new Error(`Request failed: ${res.status}`)
    }
  }
  return normalizeResponse(await res.json())
}

export async function getJSON(path: string) {
  const res = await fetch(`${API_BASE}${apiPath(path)}`, { method: 'GET', credentials: 'omit' })
  if (!res.ok) {
    try { return normalizeResponse(await res.json()) } catch { throw new Error(`Request failed: ${res.status}`) }
  }
  return normalizeResponse(await res.json())
}

export async function getAuthConfig(gatewayFlavor?: string, environmentName?: string) {
  try {
    const flavor = gatewayFlavor ?? (typeof window !== 'undefined' ? (localStorage.getItem('gatewayFlavor') ?? 'general') : 'general');
    const environment = environmentName ?? (typeof window !== 'undefined' ? (localStorage.getItem('gatewayEnvironment') ?? 'sandbox') : 'sandbox');
    const path = `/get-auth-config?gatewayFlavor=${encodeURIComponent(flavor)}&environmentName=${encodeURIComponent(environment)}`;
    const response = await getJSON(path);
    return response?.success && response.data ? { success: true, ...response.data } : response;
  } catch (err: any) {
    console.error('getAuthConfig error:', err)
    return { success: false, error: err?.message || String(err) }
  }
}

export async function getOAuthDemoConfig() {
  try {
    const response = await getJSON('/oauth-demo-config');
    return response?.success && response.data ? { success: true, ...response.data } : response;
  } catch (err: any) {
    console.error('getOAuthDemoConfig error:', err);
    return { success: false, error: err?.message || String(err) };
  }
}
