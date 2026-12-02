// ─────────────────────────────────────────────────────────
// Admin API client — connects to the shared NestJS backend
// ─────────────────────────────────────────────────────────

const configuredApiUrl = (import.meta as any).env?.VITE_API_URL?.trim().replace(/\/$/, '');
const isProdAdmin =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'admin.bingooo.co.in' ||
    window.location.hostname.endsWith('.bingooo.co.in') ||
    window.location.hostname.includes('vercel.app'));

const API_BASE = configuredApiUrl
  ? `${configuredApiUrl}/api/v1`
  : isProdAdmin
  ? 'https://api.bingooo.co.in/api/v1'
  : '/api/v1';

/** The customer storefront, for "view live" links. */
export const STOREFRONT_URL =
  (import.meta.env.VITE_STOREFRONT_URL as string | undefined)?.replace(/\/$/, '') ||
  (isProdAdmin ? 'https://www.bingooo.co.in' : 'http://localhost:5173');

/** Resolve media URLs for admin previews — rewrites localhost:3000 API urls to production API or relative */
export function resolveImageUrl(url?: string | null): string {
  if (!url) return '';
  const isProd =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'admin.bingooo.co.in' ||
      window.location.hostname.endsWith('.bingooo.co.in') ||
      window.location.hostname.includes('vercel.app'));

  let normalized = url.trim();
  if (normalized.includes('tshirt-step-3-black.png')) {
    normalized = normalized.replace('tshirt-step-3-black.png', 'black-front.png');
  }

  if (normalized.startsWith('http://localhost:3000/api/')) {
    return isProd
      ? normalized.replace('http://localhost:3000', 'https://api.bingooo.co.in')
      : normalized.replace('http://localhost:3000', '');
  }

  if (normalized.startsWith('https://localhost:3000/api/')) {
    return isProd
      ? normalized.replace('https://localhost:3000', 'https://api.bingooo.co.in')
      : normalized.replace('https://localhost:3000', '');
  }

  if (normalized.startsWith('/studio/')) {
    return `${STOREFRONT_URL}${normalized}`;
  }

  if (normalized.startsWith('/api/')) {
    return isProd ? `https://api.bingooo.co.in${normalized}` : normalized;
  }

  if (!normalized.startsWith('http://') && !normalized.startsWith('https://') && !normalized.startsWith('data:') && !normalized.startsWith('/')) {
    normalized = `/${normalized}`;
  }

  return normalized;
}

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

interface ReqOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined | null>;
}

async function request<T = unknown>(path: string, opts: ReqOptions = {}): Promise<T> {
  const { body, params, ...init } = opts;

  let url = `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;
  if (params) {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') sp.append(k, String(v));
    });
    const qs = sp.toString();
    if (qs) url += `?${qs}`;
  }

  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  headers.set('Accept', 'application/json');

  const token = localStorage.getItem('bingooo_auth_token');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(url, {
    ...init,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) {
    return null as T;
  }

  const text = await res.text();
  let json: any = null;
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
  }

  if (!res.ok || (json && json.success === false)) {
    throw new ApiError(
      res.status,
      json?.error?.code || 'UNKNOWN',
      json?.error?.message || res.statusText || 'Request failed',
    );
  }

  return (json?.data !== undefined ? json.data : json) as T;
}

export const api = {
  get: <T = unknown>(path: string, params?: Record<string, any>) =>
    request<T>(path, { method: 'GET', params }),
  post: <T = unknown>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body }),
  patch: <T = unknown>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body }),
  put: <T = unknown>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PUT', body }),
  delete: <T = unknown>(path: string) =>
    request<T>(path, { method: 'DELETE' }),
  /** Signed-in GET of a non-JSON response, e.g. the shipping label HTML. */
  text: async (path: string): Promise<string> => {
    const token = localStorage.getItem('bingooo_auth_token');
    const res = await fetch(`${API_BASE}${path}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
    if (!res.ok) throw new ApiError(res.status, 'REQUEST_FAILED', res.status === 401 || res.status === 403 ? 'Please sign in again.' : 'Request failed');
    return res.text();
  },
  upload: async (file: File, category = 'products'): Promise<{ url: string; name?: string; id?: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);
    const token = localStorage.getItem('bingooo_auth_token');
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}/media/upload`, {
      method: 'POST',
      headers,
      body: formData,
    });
    const json = await res.json();
    if (!res.ok || json.success === false) {
      throw new ApiError(
        res.status,
        json.error?.code || 'UPLOAD_FAILED',
        json.error?.message || 'Failed to upload image',
      );
    }
    return json.data || json;
  },
};
