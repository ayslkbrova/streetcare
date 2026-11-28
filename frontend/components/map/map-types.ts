import type { ContentLanguage } from '@/lib/content-language';
import type { NearbyLocationType, NearbyLocationResponse } from '@/lib/api/nearby';

export interface MapLocation {
  id: number;
  type: NearbyLocationType;
  title: string;
  imageUrl: string | null;
  latitude: number;
  longitude: number;
  href?: string;
  language?: ContentLanguage;
  status?: string;
  urgencyLevel?: 'low' | 'moderate' | 'urgent' | 'critical';
  distanceMeters?: number;
}

export interface MapCoordinates {
  latitude: number;
  longitude: number;
}

export function nearbyResponseToMapLocation(item: NearbyLocationResponse): MapLocation {
  const href = item.type === 'injured'
    ? `/dashboard/injured/${item.id}`
    : item.type === 'lostFound'
      ? `/dashboard/lost-found/${item.id}`
      : `/dashboard/shelters/${item.id}`;

  return {
    ...item,
    href,
  };
}
