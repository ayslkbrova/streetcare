'use client';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

export class ApiClient {
  private static instance: ApiClient;
  private token: string | null = null;

  private constructor() {
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('auth_token');
    }
  }

  static getInstance(): ApiClient {
    if (!ApiClient.instance) {
      ApiClient.instance = new ApiClient();
    }
    return ApiClient.instance;
  }

  setToken(token: string): void {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
    }
  }

  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_token');
    }
    return this.token;
  }

  clearToken(): void {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  async request<T>(
    endpoint: string,
    options: RequestInit & { method?: string } = {},
  ): Promise<ApiResponse<T>> {
    if (!API_BASE_URL) {
      return { error: 'NEXT_PUBLIC_API_URL is not configured' };
    }
    const url = `${API_BASE_URL.replace(/\/+$/, '')}${endpoint}`;

    try {
      const response = await fetch(url, {
        ...options,
        headers: this.getHeaders(),
      });

      // Some responses have no body; don't crash on response.json()
      const text = await response.text();
      const data = text ? JSON.parse(text) : null;

      if (response.status === 401 && this.getToken()) {
        // Token expired or invalid → forget it so the app sends the user to /login
        this.clearToken();
        if (typeof window !== 'undefined') localStorage.removeItem('auth_user');
      }

      if (response.status === 403 && data?.message === 'Account is blocked') {
        this.clearToken();
        if (typeof window !== 'undefined') {
          localStorage.removeItem('auth_user');
          if (!window.location.pathname.endsWith('/login')) {
            localStorage.setItem('account_blocked_notice', '1');
            const locale = window.location.pathname.split('/')[1] || 'az';
            window.location.assign(`/${locale}/login`);
          }
        }
      }

      if (!response.ok) {
        // NestJS validation errors come as message: string[]
        const message = Array.isArray(data?.message) ? data.message.join(', ') : data?.message;
        return { error: message || `Request failed (${response.status})` };
      }

      return { data };
    } catch (error) {
      console.error('[API Fetch Error]', error);
      return {
        error: error instanceof Error ? error.message : 'Network error',
      };
    }
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, body: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  async put<T>(endpoint: string, body: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  async patch<T>(endpoint: string, body: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  }

  async delete<T>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'DELETE',
      body: body ? JSON.stringify(body) : undefined,
    });
  }
}

export const apiClient = ApiClient.getInstance();
