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

export interface UserResponse {
  id: number;
  email: string;
  profile: {
    firstName: string;
    lastName: string;
    bio?: string;
    avatar?: string;
    phone?: string;
    address?: string;
  };
  createdAt: Date;
}

export const usersService = {
  async getUserProfile(userId: number): Promise<{ data?: UserResponse; error?: string }> {
    return apiClient.get<UserResponse>(`/users/${userId}`);
  },

  async getAllUsers(): Promise<{ data?: UserResponse[]; error?: string }> {
    return apiClient.get<UserResponse[]>('/users');
  },

  async updateUserProfile(
    userId: number,
    data: UpdateProfileRequest,
  ): Promise<{ data?: UserResponse; error?: string }> {
    return apiClient.put<UserResponse>(`/users/${userId}`, data);
  },

  async deleteUser(userId: number): Promise<{ data?: { message: string }; error?: string }> {
    return apiClient.delete<{ message: string }>(`/users/${userId}`);
  },
};
