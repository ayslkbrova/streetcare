'use client';

import { apiClient } from '../api-client';

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  bio?: string;
  avatar?: string;
  phone?: string;
  address?: string;
}

export interface MeResponse {
  id: number;
  email: string;
  role: 'user' | 'admin';
  profile: {
    firstName: string;
    lastName: string;
    bio: string | null;
    avatar: string | null;
    phone: string | null;
    address: string | null;
  };
  createdAt: string;
}

export interface PublicUserResponse {
  id: number;
  name: string;
  bio: string | null;
  avatar: string | null;
  createdAt: string;
}

export const usersService = {
  getMe: () => apiClient.get<MeResponse>('/users/me'),
  updateMe: (data: UpdateProfileRequest) => apiClient.put<MeResponse>('/users/me', data),
  deleteMe: () => apiClient.delete<{ message: string }>('/users/me'),
  getPublicProfile: (userId: number) => apiClient.get<PublicUserResponse>(`/users/${userId}`),
};
