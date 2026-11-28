'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { LocateFixed } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { MapCoordinates } from './map-types';

const LocationPickerMap = dynamic(() => import('./location-picker-map'), {
  ssr: false,
  loading: () => <div className="h-48 animate-pulse rounded-lg bg-muted md:h-64" />,
});

export function LocationPicker({
  value,
  onChange,
}: {
  value: MapCoordinates | null;
  onChange: (point: MapCoordinates | null) => void;
}) {
  const t = useTranslations('locationPicker');
  const format = useFormatter();
  const [locationError, setLocationError] = useState('');

  function useMyLocation() {
    setLocationError('');
    if (!navigator.geolocation) {
      setLocationError(t('geolocationUnavailable'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        onChange({ latitude: position.coords.latitude, longitude: position.coords.longitude });
      },
      () => setLocationError(t('geolocationDenied')),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-foreground">{t('label')}</p>
        <Button type="button" variant="outline" size="sm" onClick={useMyLocation}>
          <LocateFixed className="mr-2 h-4 w-4" />
          {t('useMyLocation')}
        </Button>
      </div>
      <div className="h-48 overflow-hidden rounded-lg border border-border md:h-64">
        <LocationPickerMap value={value} onPick={onChange} />
      </div>
      <p className="text-xs text-muted-foreground">
        {value
          ? t('coordinates', {
              latitude: format.number(value.latitude, { maximumFractionDigits: 5 }),
              longitude: format.number(value.longitude, { maximumFractionDigits: 5 }),
            })
          : t('optionalHint')}
      </p>
      {locationError && <p role="status" className="text-xs text-destructive">{locationError}</p>}
    </div>
  );
}
