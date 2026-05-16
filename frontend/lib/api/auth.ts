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
  token: string;
  profile: {
    firstName: string;
    lastName: string;
  };
}

export const authService = {
  async login(credentials: LoginRequest): Promise<{ data?: AuthResponse; error?: string }> {
    const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
    if (response.data) {
      apiClient.setToken(response.data.token);
    }
    return response;
  },

  async register(data: RegisterRequest): Promise<{ data?: AuthResponse; error?: string }> {
    const response = await apiClient.post<AuthResponse>('/auth/register', data);
    if (response.data) {
      apiClient.setToken(response.data.token);
    }
    return response;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout', {});
    apiClient.clearToken();
  },
};
