'use client';

import { apiClient } from '../api-client';

export interface CreateAnimalRequest {
  description: string;
  location: string;
  animalType?: string;
  urgencyLevel?: string;
  status?: string;
  contact?: string;
  reward?: number;
  userId?: number;
}

export interface AnimalResponse {
  id: number;
  description: string;
  location: string;
  animalType?: string;
  status: string;
  userId: number;
  userName: string;
  contact?: string;
  urgencyLevel?: string;
  reward?: number;
  createdAt: Date;
  updatedAt: Date;
}

export const animalsService = {
  // Injured Animals
  async createInjuredAnimal(data: CreateAnimalRequest): Promise<{ data?: AnimalResponse; error?: string }> {
    return apiClient.post<AnimalResponse>('/animals/injured', data);
  },

  async getInjuredAnimals(): Promise<{ data?: AnimalResponse[]; error?: string }> {
    return apiClient.get<AnimalResponse[]>('/animals/injured');
  },

  async getInjuredAnimalById(animalId: number): Promise<{ data?: AnimalResponse; error?: string }> {
    return apiClient.get<AnimalResponse>(`/animals/injured/${animalId}`);
  },

  async updateInjuredAnimal(
    animalId: number,
    data: Partial<CreateAnimalRequest>,
  ): Promise<{ data?: AnimalResponse; error?: string }> {
    return apiClient.put<AnimalResponse>(`/animals/injured/${animalId}`, data);
  },

  async deleteInjuredAnimal(animalId: number, userId: number): Promise<{ data?: { message: string }; error?: string }> {
    return apiClient.delete<{ message: string }>(`/animals/injured/${animalId}`, { userId });
  },

  // Lost/Found Animals
  async createLostFoundAnimal(data: CreateAnimalRequest): Promise<{ data?: AnimalResponse; error?: string }> {
    return apiClient.post<AnimalResponse>('/animals/lost-found', data);
  },

  async getLostFoundAnimals(): Promise<{ data?: AnimalResponse[]; error?: string }> {
    return apiClient.get<AnimalResponse[]>('/animals/lost-found');
  },

  async getLostFoundAnimalById(animalId: number): Promise<{ data?: AnimalResponse; error?: string }> {
    return apiClient.get<AnimalResponse>(`/animals/lost-found/${animalId}`);
  },

  async updateLostFoundAnimal(
    animalId: number,
    data: Partial<CreateAnimalRequest>,
  ): Promise<{ data?: AnimalResponse; error?: string }> {
    return apiClient.put<AnimalResponse>(`/animals/lost-found/${animalId}`, data);
  },

  async deleteLostFoundAnimal(animalId: number, userId: number): Promise<{ data?: { message: string }; error?: string }> {
    return apiClient.delete<{ message: string }>(`/animals/lost-found/${animalId}`, { userId });
  },
};
