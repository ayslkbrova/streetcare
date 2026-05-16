'use client';

import { apiClient } from '../api-client';

export interface CreatePostRequest {
  title: string;
  description: string;
  location?: string;
  fundingGoal?: number;
  status?: string;
  category?: string;
  userId?: number;
}

export interface UpdatePostRequest {
  title?: string;
  description?: string;
  location?: string;
  fundingGoal?: number;
  amountRaised?: number;
  status?: string;
  userId?: number;
}

export interface PostResponse {
  id: number;
  title: string;
  description: string;
  location?: string;
  fundingGoal?: number;
  amountRaised: number;
  status: string;
  userId: number;
  userName: string;
  createdAt: Date;
  updatedAt: Date;
}

export const postsService = {
  async createPost(data: CreatePostRequest): Promise<{ data?: PostResponse; error?: string }> {
    return apiClient.post<PostResponse>('/posts', data);
  },

  async getAllPosts(): Promise<{ data?: PostResponse[]; error?: string }> {
    return apiClient.get<PostResponse[]>('/posts');
  },

  async getPostById(postId: number): Promise<{ data?: PostResponse; error?: string }> {
    return apiClient.get<PostResponse>(`/posts/${postId}`);
  },

  async getPostsByUser(userId: number): Promise<{ data?: PostResponse[]; error?: string }> {
    return apiClient.get<PostResponse[]>(`/posts/user/${userId}`);
  },

  async updatePost(
    postId: number,
    data: UpdatePostRequest,
  ): Promise<{ data?: PostResponse; error?: string }> {
    return apiClient.put<PostResponse>(`/posts/${postId}`, data);
  },

  async deletePost(postId: number, userId: number): Promise<{ data?: { message: string }; error?: string }> {
    return apiClient.delete<{ message: string }>(`/posts/${postId}`, { userId });
  },
};
