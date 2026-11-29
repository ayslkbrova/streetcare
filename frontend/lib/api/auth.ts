'use client';

import { apiClient } from '../api-client';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
  firstName?: string;
  lastName?: string;
}

export interface AuthResponse {
  id: number;
  email: string;
  role: 'user' | 'admin';
  token: string;
  profile: {
    firstName: string;
    lastName: string;
    avatar?: string | null;
  };
}

const USER_KEY = 'auth_user';

function saveUser(user: AuthResponse) {
  if (typeof window === 'undefined') return;
  const { token: _token, ...rest } = user;
  localStorage.setItem(USER_KEY, JSON.stringify(rest));
}

export function updateStoredProfile(profile: {
  firstName: string;
  lastName: string;
  avatar?: string | null;
}) {
  if (typeof window === 'undefined') return;
  const current = authService.getCurrentUser();
  if (!current) return;
  localStorage.setItem('auth_user', JSON.stringify({
    ...current,
    profile: { ...current.profile, ...profile },
  }));
  window.dispatchEvent(new Event('auth-user-updated'));
}

export function updateStoredRole(role: 'user' | 'admin') {
  if (typeof window === 'undefined') return;
  const current = authService.getCurrentUser();
  if (!current) return;
  localStorage.setItem(USER_KEY, JSON.stringify({ ...current, role }));
  window.dispatchEvent(new Event('auth-user-updated'));
}

export const authService = {
  getCurrentUser(): Omit<AuthResponse, 'token'> | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  async login(credentials: LoginRequest): Promise<{ data?: AuthResponse; error?: string }> {
    const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
    if (response.data) {
      apiClient.setToken(response.data.token);
      saveUser(response.data);
    }
    return response;
  },

  async register(data: RegisterRequest): Promise<{ data?: AuthResponse; error?: string }> {
    const response = await apiClient.post<AuthResponse>('/auth/register', data);
    if (response.data) {
      apiClient.setToken(response.data.token);
      saveUser(response.data);
    }
    return response;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout', {});
    apiClient.clearToken();
    if (typeof window !== 'undefined') localStorage.removeItem(USER_KEY);
  },
};
