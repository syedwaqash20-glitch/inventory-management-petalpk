/**
 * services/apiService.ts
 * Centralized API service replacing api.php calls.
 * Handles JWT storage, injection in headers, and all API calls.
 */

const API_BASE = '/api';
const TOKEN_KEY = 'petal_jwt';
const USER_KEY = 'petal_user';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface AuthUser {
  user_id: string;
  email: string;
  business_name: string;
}

export interface AppPayload {
  settings?: any;
  inventory?: any[];
  partners?: any[];
  transactions?: any[];
  campaigns?: any[];
  orders?: any[];
}

// ── Token helpers ─────────────────────────────────────────────────────────────

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const getUser = (): AuthUser | null => {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? JSON.parse(raw) : null;
};

const saveSession = (token: string, user: AuthUser) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const logout = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const isAuthenticated = (): boolean => !!getToken();

// ── Auth headers ──────────────────────────────────────────────────────────────

const authHeaders = (): HeadersInit => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${getToken()}`,
});

// ── API calls ─────────────────────────────────────────────────────────────────

export const register = async (
  email: string,
  password: string,
  businessName: string = 'Petal.pk'
): Promise<AuthUser> => {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, business_name: businessName }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || 'Registration failed');
  }

  const user: AuthUser = {
    user_id: data.user_id,
    email: data.email,
    business_name: data.business_name,
  };
  saveSession(data.access_token, user);
  return user;
};

export const login = async (email: string, password: string): Promise<AuthUser> => {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || 'Login failed');
  }

  const user: AuthUser = {
    user_id: data.user_id,
    email: data.email,
    business_name: data.business_name,
  };
  saveSession(data.access_token, user);
  return user;
};

export const loadData = async (): Promise<any> => {
  const res = await fetch(`${API_BASE}/data/load`, {
    headers: authHeaders(),
  });

  if (res.status === 401) {
    logout();
    throw new Error('SESSION_EXPIRED');
  }

  if (!res.ok) {
    throw new Error(`Load failed: ${res.status}`);
  }

  return res.json();
};

export const syncData = async (payload: AppPayload): Promise<void> => {
  const res = await fetch(`${API_BASE}/data/sync`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });

  if (res.status === 401) {
    logout();
    throw new Error('SESSION_EXPIRED');
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Sync failed');
  }
};
