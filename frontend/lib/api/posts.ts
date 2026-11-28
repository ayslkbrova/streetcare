'use client';

import { apiClient } from '../api-client';
import type { ContentLanguage } from '../content-language';

// userId is never sent: the backend reads it from the JWT token.
export type PostCategory = 'medical' | 'food' | 'shelter' | 'sterilization' | 'other';

export interface CreatePostRequest {
  title: string;
  description: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  fundingGoal?: number;
  category?: PostCategory;
  language?: ContentLanguage;
  imageUrl?: string;
  status?: 'active' | 'completed' | 'closed';
}

export type UpdatePostRequest = Partial<CreatePostRequest>;

export interface PostResponse {
  id: number;
  title: string;
  description: string;
  location: string | null;
  latitude: number | null;
  longitude: number | null;
  category: PostCategory | null;
  language: ContentLanguage;
  imageUrl: string | null;
  fundingGoal: number | null;
  amountRaised: number;
  status: 'active' | 'completed' | 'closed';
  userId: number;
  userName: string;
  createdAt: string;
  updatedAt: string;
}

export const postsService = {
  createPost: (data: CreatePostRequest) => apiClient.post<PostResponse>('/posts', data),
  getAllPosts: () => apiClient.get<PostResponse[]>('/posts'),
  getMyPosts: () => apiClient.get<PostResponse[]>('/posts/me'),
  getPostById: (postId: number) => apiClient.get<PostResponse>(`/posts/${postId}`),
  getPostsByUser: (userId: number) => apiClient.get<PostResponse[]>(`/posts/user/${userId}`),
  updatePost: (postId: number, data: UpdatePostRequest) => apiClient.put<PostResponse>(`/posts/${postId}`, data),
  deletePost: (postId: number) => apiClient.delete<{ message: string }>(`/posts/${postId}`),
};
