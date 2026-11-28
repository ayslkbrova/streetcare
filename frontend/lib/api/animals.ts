'use client';

import { apiClient } from '../api-client';
import type { ContentLanguage } from '../content-language';

export type UrgencyLevel = 'low' | 'moderate' | 'urgent' | 'critical';
export type Species = 'dog' | 'cat' | 'bird' | 'other';

// ---------- Injured ----------
export interface CreateInjuredAnimalRequest {
  animalName?: string;
  species?: Species;
  language?: ContentLanguage;
  condition: string;
  location: string;
  latitude?: number;
  longitude?: number;
  urgencyLevel?: UrgencyLevel;
  fundingGoal?: number;
  contactPhone?: string;
  imageUrl?: string;
  status?: 'active' | 'resolved' | 'closed';
}

export interface InjuredAnimalResponse extends Required<Omit<CreateInjuredAnimalRequest, 'animalName' | 'species' | 'fundingGoal' | 'contactPhone' | 'imageUrl' | 'latitude' | 'longitude'>> {
  id: number;
  animalName: string | null;
  species: Species | null;
  language: ContentLanguage;
  latitude: number | null;
  longitude: number | null;
  fundingGoal: number | null;
  amountRaised: number;
  contactPhone: string | null;
  imageUrl: string | null;
  userId: number;
  userName: string;
  createdAt: string;
  updatedAt: string;
}

// ---------- Lost / Found ----------
export interface CreateLostFoundRequest {
  status: 'lost' | 'found';
  petName?: string;
  species?: Species;
  language?: ContentLanguage;
  breed?: string;
  location: string;
  latitude?: number;
  longitude?: number;
  description: string;
  contactPhone?: string;
  reward?: number;
  imageUrl?: string;
}

export interface LostFoundResponse {
  id: number;
  status: 'lost' | 'found';
  petName: string | null;
  species: Species | null;
  language: ContentLanguage;
  breed: string | null;
  location: string;
  latitude: number | null;
  longitude: number | null;
  description: string;
  contactPhone: string | null;
  reward: number | null;
  imageUrl: string | null;
  isResolved: boolean;
  userId: number;
  userName: string;
  createdAt: string;
  updatedAt: string;
}

export const animalsService = {
  // Injured
  createInjuredAnimal: (data: CreateInjuredAnimalRequest) =>
    apiClient.post<InjuredAnimalResponse>('/animals/injured', data),
  getInjuredAnimals: () => apiClient.get<InjuredAnimalResponse[]>('/animals/injured'),
  getMyInjuredAnimals: () => apiClient.get<InjuredAnimalResponse[]>('/animals/injured/me'),
  getInjuredAnimalById: (id: number) => apiClient.get<InjuredAnimalResponse>(`/animals/injured/${id}`),
  updateInjuredAnimal: (id: number, data: Partial<CreateInjuredAnimalRequest>) =>
    apiClient.put<InjuredAnimalResponse>(`/animals/injured/${id}`, data),
  deleteInjuredAnimal: (id: number) => apiClient.delete<{ message: string }>(`/animals/injured/${id}`),

  // Lost / Found
  createLostFoundAnimal: (data: CreateLostFoundRequest) =>
    apiClient.post<LostFoundResponse>('/animals/lost-found', data),
  getLostFoundAnimals: () => apiClient.get<LostFoundResponse[]>('/animals/lost-found'),
  getMyLostFoundAnimals: () => apiClient.get<LostFoundResponse[]>('/animals/lost-found/me'),
  getLostFoundAnimalById: (id: number) => apiClient.get<LostFoundResponse>(`/animals/lost-found/${id}`),
  updateLostFoundAnimal: (id: number, data: Partial<CreateLostFoundRequest> & { isResolved?: boolean }) =>
    apiClient.put<LostFoundResponse>(`/animals/lost-found/${id}`, data),
  deleteLostFoundAnimal: (id: number) => apiClient.delete<{ message: string }>(`/animals/lost-found/${id}`),
};
