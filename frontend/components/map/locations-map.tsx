'use client';

import dynamic from 'next/dynamic';
import type { MapCoordinates, MapLocation } from './map-types';

const LeafletMap = dynamic(() => import('./leaflet-map'), {
  ssr: false,
  loading: () => <div className="h-full min-h-[260px] animate-pulse rounded-lg bg-muted" />,
});

export function LocationsMap({
  markers,
  center,
  userLocation,
  radius,
}: {
  markers: MapLocation[];
  center?: MapCoordinates;
  userLocation?: MapCoordinates | null;
  radius?: number;
}) {
  return <LeafletMap markers={markers} center={center} userLocation={userLocation} radius={radius} />;
}
