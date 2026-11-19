const API_BASE = import.meta.env.VITE_API_BASE || '/api';

const TOKEN_KEY = 'insightiq_auth_token';
const WS_KEY = 'insightiq_active_ws_id';
const USER_KEY = 'insightiq_user_profile';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getStoredWorkspaceId() {
  const val = localStorage.getItem(WS_KEY);
  return val ? parseInt(val, 10) : null;
}

export function saveSession(token, user, workspaceId) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  if (workspaceId !== undefined && workspaceId !== null) {
    localStorage.setItem(WS_KEY, String(workspaceId));
  }
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(WS_KEY);
}

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = getStoredToken();
  const wsId = getStoredWorkspaceId();

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (wsId) {
    headers['X-Workspace-Id'] = String(wsId);
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.detail) message = data.detail;
    } catch {
      // Fallback to generic message if body is non-JSON.
    }
    if (res.status === 401 && token) {
      clearSession();
      window.dispatchEvent(new CustomEvent('insightiq:unauthorized'));
    }
    throw new Error(message);
  }
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return res.json();
  }
  return res.text();
}

export const api = {
  // --- Auth & Identity ---
  register: (payload) =>
    request('/v1/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    request('/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  getMe: () => request('/v1/auth/me'),

  // --- Workspaces Management ---
  listWorkspaces: () => request('/v1/workspaces'),
  createWorkspace: (payload) =>
    request('/v1/workspaces', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  getWorkspaceDetails: (id) => request(`/v1/workspaces/${id}`),
  updateWorkspace: (payload, id) => {
    const wsId = id || getStoredWorkspaceId();
    if (wsId) {
      return request(`/v1/workspaces/${wsId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }
    return request('/workspace', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },

  // --- Workspace Data Seed & Reset ---
  seedDemo: () => {
    const token = getStoredToken();
    const endpoint = token ? '/v1/workspace/seed-demo' : '/workspace/seed-demo';
    return request(endpoint, { method: 'POST' });
  },
  resetWorkspace: () => {
    const token = getStoredToken();
    const endpoint = token ? '/v1/workspace/reset' : '/workspace/reset';
    return request(endpoint, { method: 'POST' });
  },

  // --- Health & Meta ---
  health: () => request('/health'),

  // --- Analytics & Financial Engine ---
  getDashboard: (month) => {
    const token = getStoredToken();
    const base = token ? '/v1/analytics/dashboard' : '/analytics/dashboard';
    return request(month ? `${base}?month=${encodeURIComponent(month)}` : base);
  },
  getPnl: (month) => {
    const token = getStoredToken();
    const base = token ? '/v1/analytics/pnl' : '/analytics/pnl';
    return request(month ? `${base}?month=${encodeURIComponent(month)}` : base);
  },
  exportReportUrl: (month) => {
    const token = getStoredToken();
    const base = token ? `${API_BASE}/v1/analytics/report/export` : `${API_BASE}/analytics/report/export`;
    return month ? `${base}?month=${encodeURIComponent(month)}` : base;
  },

  // --- Transactions & Ledger ---
  listTransactions: (filters = {}) => {
    const token = getStoredToken();
    const base = token ? '/v1/transactions' : '/transactions';
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    const qs = params.toString();
    return request(qs ? `${base}?${qs}` : base);
  },
  createTransaction: (payload) => {
    const token = getStoredToken();
    const base = token ? '/v1/transactions' : '/transactions';
    return request(base, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },
  updateTransaction: (id, payload) => {
    const token = getStoredToken();
    const base = token ? `/v1/transactions/${id}` : `/transactions/${id}`;
    return request(base, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },
  deleteTransaction: (id) => {
    const token = getStoredToken();
    const base = token ? `/v1/transactions/${id}` : `/transactions/${id}`;
    return request(base, { method: 'DELETE' });
  },

  // --- CSV Ingestion ---
  previewCsv: (file) => {
    const token = getStoredToken();
    const base = token ? '/v1/csv/preview' : '/csv/preview';
    const form = new FormData();
    form.append('file', file);
    return request(base, { method: 'POST', body: form });
  },
  importCsv: (file) => {
    const token = getStoredToken();
    const base = token ? '/v1/csv/import' : '/csv/import';
    const form = new FormData();
    form.append('file', file);
    return request(base, { method: 'POST', body: form });
  },
  csvTemplateUrl: `${API_BASE}/csv/template`,

  // --- Grounded AI Assistant ---
  askInsight: (question, month) => {
    const token = getStoredToken();
    const base = token ? '/v1/insights/ask' : '/insights/ask';
    return request(base, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, month: month || null }),
    });
  },
};
