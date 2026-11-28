import { BadRequestException } from '@nestjs/common';

export interface LocationPoint {
  type: 'Point';
  coordinates: [number, number];
}

export interface LocationCoordinates {
  latitude: number | null;
  longitude: number | null;
}

export function createLocationPoint(
  latitude?: string | number | null,
  longitude?: string | number | null,
): LocationPoint | null {
  const hasLatitude = latitude !== undefined && latitude !== null && latitude !== '';
  const hasLongitude = longitude !== undefined && longitude !== null && longitude !== '';

  if (hasLatitude !== hasLongitude) {
    throw new BadRequestException('Latitude and longitude must be provided together');
  }
  if (!hasLatitude || !hasLongitude) return null;

  return {
    type: 'Point',
    coordinates: [Number(longitude), Number(latitude)],
  };
}

export function locationCoordinatesFromRaw(raw: Record<string, unknown>): LocationCoordinates {
  const latitude = raw.latitude;
  const longitude = raw.longitude;

  return {
    latitude: latitude == null ? null : Number(latitude),
    longitude: longitude == null ? null : Number(longitude),
  };
}
