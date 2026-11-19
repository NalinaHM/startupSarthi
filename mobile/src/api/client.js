/**
 * InsightIQ Mobile API Client
 * Shared backend connection for Android & iOS apps
 */

import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Dynamically resolve host from Expo Metro bundler IP, or fallback to current PC LAN IP
function resolveDefaultHost() {
  const debuggerHost = Constants?.expoConfig?.hostUri || Constants?.manifest?.debuggerHost;
  if (debuggerHost) {
    const ip = debuggerHost.split(':')[0];
    if (ip && ip !== 'localhost' && ip !== '127.0.0.1') {
      return `http://${ip}:8000/api`;
    }
  }
  return 'http://192.168.1.49:8000/api';
}

const DEFAULT_HOST = resolveDefaultHost();

let activeApiBase = DEFAULT_HOST;
let authToken = null;
let activeWorkspaceId = null;
let activeUser = null;

export const session = {
  getApiBase: () => activeApiBase,
  setApiBase: (url) => {
    activeApiBase = url.replace(/\/+$/, '');
  },
  getToken: () => authToken,
  getUser: () => activeUser,
  getWorkspaceId: () => activeWorkspaceId,
  setSession: (token, user, workspaceId) => {
    authToken = token;
    activeUser = user;
    if (workspaceId !== undefined) activeWorkspaceId = workspaceId;
  },
  clearSession: () => {
    authToken = null;
    activeUser = null;
    activeWorkspaceId = null;
  },
};

async function request(path, options = {}) {
  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }
  if (activeWorkspaceId) {
    headers['X-Workspace-Id'] = String(activeWorkspaceId);
  }

  const url = `${activeApiBase}${path}`;
  try {
    const res = await fetch(url, { ...options, headers });
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = { text };
    }

    if (!res.ok) {
      const errMessage = data?.detail || `Server error (${res.status})`;
      throw new Error(errMessage);
    }
    return data;
  } catch (err) {
    if (err.message.includes('Network request failed')) {
      throw new Error(`Cannot reach server at ${activeApiBase}. Ensure FastAPI backend is running.`);
    }
    throw err;
  }
}

export const mobileApi = {
  // Auth
  login: (email, password) =>
    request('/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (payload) =>
    request('/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMe: () => request('/v1/auth/me'),

  // Workspaces
  listWorkspaces: () => request('/v1/workspaces'),
  createWorkspace: (payload) =>
    request('/v1/workspaces', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Financial Analytics
  getDashboard: (month) =>
    request(month ? `/v1/analytics/dashboard?month=${encodeURIComponent(month)}` : '/v1/analytics/dashboard'),

  // Ledger & Transactions
  listTransactions: (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    const qs = params.toString();
    return request(qs ? `/v1/transactions?${qs}` : '/v1/transactions');
  },
  createTransaction: (payload) =>
    request('/v1/transactions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteTransaction: (id) =>
    request(`/v1/transactions/${id}`, { method: 'DELETE' }),

  // Assistant Q&A
  askAssistant: (question, month) =>
    request('/v1/insights/ask', {
      method: 'POST',
      body: JSON.stringify({ question, month: month || null }),
    }),

  // Seed & Reset
  seedDemo: () => request('/v1/workspace/seed-demo', { method: 'POST' }),
  resetWorkspace: () => request('/v1/workspace/reset', { method: 'POST' }),
};
