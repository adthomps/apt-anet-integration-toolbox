export const API_BASE = import.meta.env.VITE_API_BASE || 'https://apt-anet-integration-toolbox-worker.apt-account.workers.dev'

function apiPath(path: string) {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return normalized.startsWith('/api/') ? normalized : `/api${normalized}`;
}

export async function postJSON(path: string, body: unknown) {
  const res = await fetch(`${API_BASE}${apiPath(path)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    credentials: 'omit'
  })
  if (!res.ok) {
    try {
      const json = await res.json()
      return json
    } catch {
      throw new Error(`Request failed: ${res.status}`)
    }
  }
  return res.json()
}

export async function getJSON(path: string) {
  const res = await fetch(`${API_BASE}${apiPath(path)}`, { method: 'GET', credentials: 'omit' })
  if (!res.ok) {
    try { return await res.json() } catch { throw new Error(`Request failed: ${res.status}`) }
  }
  return res.json()
}

export async function getAuthConfig(gatewayFlavor?: string) {
  try {
    const flavor = gatewayFlavor ?? (typeof window !== 'undefined' ? (localStorage.getItem('gatewayFlavor') ?? 'general') : 'general');
    const path = `/get-auth-config?gatewayFlavor=${encodeURIComponent(flavor)}`;
    const response = await getJSON(path);
    return response?.success && response.data ? { success: true, ...response.data } : response;
  } catch (err: any) {
    console.error('getAuthConfig error:', err)
    return { success: false, error: err?.message || String(err) }
  }
}
