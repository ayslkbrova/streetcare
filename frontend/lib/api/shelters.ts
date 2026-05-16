'use client';

import { apiClient } from '../api-client';

export interface CreateShelterRequest {
  title: string;
  address: string;
  location?: string;
  type: string;
  phone?: string;
  workingHours?: string;
  description?: string;
  status?: string;
  userId?: number;
}

export interface ShelterResponse {
  id: number;
  title: string;
  address: string;
  location?: string;
  type: string;
  phone?: string;
  workingHours?: string;
  description?: string;
  status: string;
  userId: number;
  userName: string;
  createdAt: Date;
  updatedAt: Date;
}

export const sheltersService = {
  async createShelter(data: CreateShelterRequest): Promise<{ data?: ShelterResponse; error?: string }> {
    return apiClient.post<ShelterResponse>('/shelters', data);
  },

  async getAllShelters(): Promise<{ data?: ShelterResponse[]; error?: string }> {
    return apiClient.get<ShelterResponse[]>('/shelters');
  },

  async getShelterById(shelterId: number): Promise<{ data?: ShelterResponse; error?: string }> {
    return apiClient.get<ShelterResponse>(`/shelters/${shelterId}`);
  },

  async getSheltersByUser(userId: number): Promise<{ data?: ShelterResponse[]; error?: string }> {
    return apiClient.get<ShelterResponse[]>(`/shelters/user/${userId}`);
  },

  async updateShelter(
    shelterId: number,
    data: Partial<CreateShelterRequest>,
  ): Promise<{ data?: ShelterResponse; error?: string }> {
    return apiClient.put<ShelterResponse>(`/shelters/${shelterId}`, data);
  },

  async deleteShelter(shelterId: number, userId: number): Promise<{ data?: { message: string }; error?: string }> {
    return apiClient.delete<{ message: string }>(`/shelters/${shelterId}`, { userId });
  },
};
