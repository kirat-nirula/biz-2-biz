const API_BASE = import.meta.env.VITE_API_URL || '/api/v1';
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function getCookieValue(name) {
  if (typeof document === 'undefined') return '';
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : '';
}

let csrfPromise = null;
async function ensureCsrfToken() {
  const existing = getCookieValue('biz_csrf_token');
  if (existing) return existing;

  if (!csrfPromise) {
    csrfPromise = fetch(`${API_BASE}/auth/csrf`, {
      method: 'GET',
      credentials: 'include',
    })
      .then((res) => (res.ok ? res.json() : {}))
      .then((data) => data?.csrfToken || getCookieValue('biz_csrf_token'))
      .catch(() => '')
      .finally(() => {
        csrfPromise = null;
      });
  }
  return csrfPromise;
}

let refreshPromise = null;
async function tryRefreshSession() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const csrfToken = await ensureCsrfToken();
      const headers = { 'Content-Type': 'application/json' };
      if (csrfToken) headers['X-CSRF-Token'] = csrfToken;

      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers,
        credentials: 'include',
      });
      return res.ok;
    })()
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function apiRequest(path, options = {}, _retried = false) {
  const { method = 'GET', body, headers = {}, signal } = options;
  const upperMethod = method.toUpperCase();

  const reqHeaders = {
    'Content-Type': 'application/json',
    ...headers,
  };

  if (!SAFE_METHODS.has(upperMethod)) {
    const csrfToken = getCookieValue('biz_csrf_token') || (await ensureCsrfToken());
    if (csrfToken) {
      reqHeaders['X-CSRF-Token'] = csrfToken;
    }
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method: upperMethod,
    headers: reqHeaders,
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

  // Transparently refresh short-lived HttpOnly access cookie once on 401
  if (res.status === 401 && !_retried && !path.startsWith('/auth/')) {
    const refreshed = await tryRefreshSession();
    if (refreshed) {
      return apiRequest(path, options, true);
    }
  }

  const contentType = res.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await res.json().catch(() => ({}))
    : { error: await res.text() };

  if (!res.ok) {
    const message = payload?.error || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    err.details = payload?.details;
    throw err;
  }

  return payload;
}

export const api = {
  get: (path, opts) => apiRequest(path, { ...opts, method: 'GET' }),
  post: (path, body, opts) => apiRequest(path, { ...opts, method: 'POST', body }),
  patch: (path, body, opts) => apiRequest(path, { ...opts, method: 'PATCH', body }),
  delete: (path, body, opts) => apiRequest(path, { ...opts, method: 'DELETE', body }),
};
