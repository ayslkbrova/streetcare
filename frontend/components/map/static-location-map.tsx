'use client';

import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import type { MapLocation } from './map-types';
import type { MapItemType } from './marker-styles';

const LeafletMap = dynamic(() => import('./leaflet-map'), {
  ssr: false,
  loading: () => <div className="h-56 animate-pulse rounded-lg bg-muted" />,
});

export function StaticLocationMap({
  latitude,
  longitude,
  type,
  status,
}: {
  latitude: number;
  longitude: number;
  type: MapItemType;
  status?: string;
}) {
  const t = useTranslations('map');
  const pin: MapLocation = {
    id: 0,
    type,
    title: '',
    imageUrl: null,
    latitude,
    longitude,
    status,
  };
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

  return (
    <div className="flex flex-col gap-2">
      <div className="h-56 overflow-hidden rounded-lg border border-border">
        <LeafletMap
          markers={[pin]}
          center={{ latitude, longitude }}
          zoom={14}
          interactive={false}
          showPopups={false}
        />
      </div>
      <a href={googleMapsUrl} target="_blank" rel="noreferrer" className="text-sm font-medium text-primary underline">
        {t('openGoogleMaps')}
      </a>
    </div>
  );
}
