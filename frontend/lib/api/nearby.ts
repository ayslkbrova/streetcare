'use client';

import { apiClient } from '../api-client';

export type NearbyLocationType = 'injured' | 'lostFound' | 'shelter';

export interface NearbyLocationResponse {
  type: NearbyLocationType;
  id: number;
  title: string;
  imageUrl: string | null;
  latitude: number;
  longitude: number;
  distanceMeters: number;
  urgencyLevel?: 'low' | 'moderate' | 'urgent' | 'critical';
  status?: string;
}

export const nearbyService = {
  getNearby: (latitude: number, longitude: number, radius: number) => {
    const query = new URLSearchParams({
      lat: String(latitude),
      lng: String(longitude),
      radius: String(radius),
      types: 'injured,lostFound,shelter',
    });
    return apiClient.get<NearbyLocationResponse[]>(`/nearby?${query.toString()}`);
  },
};
