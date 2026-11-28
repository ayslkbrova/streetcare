export type NearbyItemType = 'injured' | 'lostFound' | 'shelter';

export interface NearbyResponseDto {
  type: NearbyItemType;
  id: number;
  title: string;
  imageUrl: string | null;
  latitude: number;
  longitude: number;
  distanceMeters: number;
  urgencyLevel?: string;
  status?: string;
}
