'use client';

import { apiClient } from '../api-client';
import type { ContentLanguage } from '../content-language';

export type ShelterType = 'shelter' | 'feeding' | 'colony';

export interface CreateShelterRequest {
  title: string;
  address: string;
  language?: ContentLanguage;
  location?: string;
  latitude?: number;
  longitude?: number;
  type: ShelterType;
  phone?: string;
  workingHours?: string;
  description?: string;
}

export interface ShelterResponse {
  id: number;
  title: string;
  address: string;
  language: ContentLanguage;
  location: string | null;
  latitude: number | null;
  longitude: number | null;
  type: ShelterType;
  phone: string | null;
  workingHours: string | null;
  description: string | null;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason: string | null;
  userId: number;
  userName: string;
  createdAt: string;
  updatedAt: string;
}

export const sheltersService = {
  createShelter: (data: CreateShelterRequest) => apiClient.post<ShelterResponse>('/shelters', data),
  getAllShelters: () => apiClient.get<ShelterResponse[]>('/shelters'),
  getMyShelters: () => apiClient.get<ShelterResponse[]>('/shelters/me'),
  getShelterById: (id: number) => apiClient.get<ShelterResponse>(`/shelters/${id}`),
  getSheltersByUser: (userId: number) => apiClient.get<ShelterResponse[]>(`/shelters/user/${userId}`),
  updateShelter: (id: number, data: Partial<CreateShelterRequest>) =>
    apiClient.put<ShelterResponse>(`/shelters/${id}`, data),
  deleteShelter: (id: number) => apiClient.delete<{ message: string }>(`/shelters/${id}`),
};
