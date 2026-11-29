'use client';

import { apiClient } from '../api-client';

export interface PageResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}

export interface AdminShelter {
  id: number;
  title: string;
  type: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason: string | null;
  author: string;
  email: string;
  createdAt: string;
}

export interface AdminContent {
  id: number;
  type: 'injured' | 'lostFound' | 'post' | 'shelter';
  title: string;
  imageUrl: string | null;
  status: string;
  createdAt: string;
  author: string;
  email: string;
  href: string;
  location: string | null;
}

export interface AdminUser {
  id: number;
  email: string;
  name: string;
  role: 'user' | 'admin';
  isBlocked: boolean;
  createdAt: string;
  itemsCount: number;
}

export interface AdminAction {
  id: number;
  adminId: number | null;
  adminName: string | null;
  action: string;
  targetType: string;
  targetId: number;
  details: Record<string, unknown> | null;
  createdAt: string;
}

export interface AdminStats {
  users: number;
  blockedUsers: number;
  injured: { active: number; resolved: number };
  lostFound: { open: number; resolved: number };
  shelters: { pending: number; approved: number; rejected: number };
  posts: number;
  newItemsLast7Days: number;
}

export const adminService = {
  getStats: () => apiClient.get<AdminStats>('/admin/stats'),
  getShelters: (status: string, page: number, limit = 20) =>
    apiClient.get<PageResponse<AdminShelter>>(`/admin/shelters?status=${status}&page=${page}&limit=${limit}`),
  updateShelterStatus: (id: number, status: 'approved' | 'rejected', reason?: string) =>
    apiClient.patch(`/admin/shelters/${id}/status`, { status, reason }),
  getContent: (type: AdminContent['type'], search: string, page: number, limit = 20) =>
    apiClient.get<PageResponse<AdminContent>>(
      `/admin/content?type=${type}&search=${encodeURIComponent(search)}&page=${page}&limit=${limit}`,
    ),
  deleteContent: (type: AdminContent['type'], id: number, reason: string) =>
    apiClient.delete(`/admin/content/${type}/${id}`, { reason }),
  getUsers: (search: string, page: number, limit = 20) =>
    apiClient.get<PageResponse<AdminUser>>(
      `/admin/users?search=${encodeURIComponent(search)}&page=${page}&limit=${limit}`,
    ),
  updateUser: (id: number, patch: { role?: 'user' | 'admin'; isBlocked?: boolean }) =>
    apiClient.patch(`/admin/users/${id}`, patch),
  getActions: (page: number, limit = 20) =>
    apiClient.get<PageResponse<AdminAction>>(`/admin/actions?page=${page}&limit=${limit}`),
};
