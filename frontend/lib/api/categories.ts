'use client';

import { apiClient } from '../api-client';

export interface Category {
  id: number;
  name: string;
  icon: string;
}

export const categoriesService = {
  async getCategories(): Promise<{ data?: { animals: Category[]; posts: Category[] }; error?: string }> {
    return apiClient.get('/categories');
  },

  async getAnimalCategories(): Promise<{ data?: Category[]; error?: string }> {
    return apiClient.get<Category[]>('/categories/animals');
  },

  async getPostCategories(): Promise<{ data?: Category[]; error?: string }> {
    return apiClient.get<Category[]>('/categories/posts');
  },
};
