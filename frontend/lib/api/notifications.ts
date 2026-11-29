'use client';

import { apiClient } from '../api-client';

export type NotificationType =
  | 'nearby_injured'
  | 'nearby_lost_found'
  | 'shelter_approved'
  | 'shelter_rejected'
  | 'content_removed';

export interface NotificationItem {
  id: number;
  type: NotificationType;
  targetType: string | null;
  targetId: number | null;
  data: Record<string, unknown> | null;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationPage {
  items: NotificationItem[];
  total: number;
  unread: number;
  page: number;
  limit: number;
}

export interface NotificationSettings {
  enabled: boolean;
  latitude: number | null;
  longitude: number | null;
  radiusM: number;
}

export interface UpdateNotificationSettings {
  enabled?: boolean;
  latitude?: number | null;
  longitude?: number | null;
  radiusM?: number;
}

export const NOTIFICATIONS_UPDATED_EVENT = 'streetcare-notifications-updated';

export function notifyNotificationsUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(NOTIFICATIONS_UPDATED_EVENT));
  }
}

export const notificationsService = {
  list: (page = 1, limit = 20) =>
    apiClient.get<NotificationPage>(`/notifications?page=${page}&limit=${limit}`),
  unreadCount: () => apiClient.get<{ count: number }>('/notifications/unread-count'),
  markRead: (id: number) => apiClient.patch<{ message: string }>(`/notifications/${id}/read`, {}),
  markAllRead: () => apiClient.patch<{ message: string }>('/notifications/read-all', {}),
  getSettings: () => apiClient.get<NotificationSettings>('/users/me/notification-settings'),
  updateSettings: (settings: UpdateNotificationSettings) =>
    apiClient.patch<NotificationSettings>('/users/me/notification-settings', settings),
};
