'use client';

import { useEffect, useMemo } from 'react';
import Image from 'next/image';
import L from 'leaflet';
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { useFormatter, useTranslations } from 'next-intl';
import { PawPrint } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { ContentLanguageText } from '@/components/content-language';
import { getMapMarkerColor, MAP_MARKER_COLORS } from './marker-styles';
import type { MapCoordinates, MapLocation } from './map-types';
import 'leaflet/dist/leaflet.css';

const BAKU: MapCoordinates = { latitude: 40.4093, longitude: 49.8671 };

interface LeafletMapProps {
  markers: MapLocation[];
  center?: MapCoordinates;
  userLocation?: MapCoordinates | null;
  radius?: number;
  interactive?: boolean;
  showPopups?: boolean;
  zoom?: number;
}

function MapViewport({ center }: { center: MapCoordinates }) {
  const map = useMap();

  useEffect(() => {
    map.setView([center.latitude, center.longitude], map.getZoom());
  }, [center, map]);

  return null;
}

function getMarkerIcon(item: MapLocation) {
  const urgent = item.type === 'injured' && (item.urgencyLevel === 'urgent' || item.urgencyLevel === 'critical');
  const size = urgent ? 38 : 28;
  return L.divIcon({
    className: 'streetcare-map-marker',
    html: `<span style="display:block;width:${size}px;height:${size}px;background:${getMapMarkerColor(item.type, item.status)};border:3px solid white;border-radius:50% 50% 50% 0;box-shadow:0 2px 6px #0005;transform:rotate(-45deg)"></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
  });
}

function formatDistance(meters: number, format: ReturnType<typeof useFormatter>) {
  if (meters < 1000) {
    return format.number(meters, { style: 'unit', unit: 'meter', unitDisplay: 'short', maximumFractionDigits: 0 });
  }
  return format.number(meters / 1000, { style: 'unit', unit: 'kilometer', unitDisplay: 'short', maximumFractionDigits: 1 });
}

export default function LeafletMap({
  markers,
  center: initialCenter,
  userLocation = null,
  radius = 200,
  interactive = true,
  showPopups = true,
  zoom = 12,
}: LeafletMapProps) {
  const t = useTranslations('map');
  const format = useFormatter();
  const startingCenter = initialCenter ?? BAKU;
  const center = userLocation ?? startingCenter;

  const markerIcons = useMemo(
    () => new Map(markers.map((item) => [`${item.type}:${item.id}`, getMarkerIcon(item)])),
    [markers],
  );

  return (
    <MapContainer
      center={[startingCenter.latitude, startingCenter.longitude]}
      zoom={zoom}
      scrollWheelZoom={interactive}
      dragging={interactive}
      doubleClickZoom={interactive}
      zoomControl={interactive}
      className="h-full w-full"
      style={{ minHeight: '100%' }}
    >
      <MapViewport center={center} />
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="© OpenStreetMap contributors"
      />
      {markers.map((item) => (
        <Marker
          key={`${item.type}:${item.id}`}
          position={[item.latitude, item.longitude]}
          icon={markerIcons.get(`${item.type}:${item.id}`)}
        >
          {showPopups && (
            <Popup>
              <div className="w-56 space-y-2">
                {item.imageUrl && (
                  <Image
                    src={item.imageUrl}
                    alt={item.title}
                    width={240}
                    height={120}
                    unoptimized
                    className="h-24 w-full rounded object-cover"
                  />
                )}
                {!item.imageUrl && (
                  <div className="flex h-24 items-center justify-center rounded bg-secondary text-muted-foreground">
                    <PawPrint className="h-8 w-8" />
                  </div>
                )}
                {item.language ? (
                  <ContentLanguageText language={item.language}>
                    <p className="font-semibold">{item.title}</p>
                  </ContentLanguageText>
                ) : (
                  <p className="font-semibold">{item.title}</p>
                )}
                <div className="flex flex-wrap gap-1 text-xs">
                  <span
                    className="rounded-full px-2 py-1"
                    style={{ backgroundColor: getMapMarkerColor(item.type, item.status), color: '#fff' }}
                  >
                    {t(`types.${item.type === 'lostFound' ? item.status === 'found' ? 'found' : 'lost' : item.type}`)}
                  </span>
                  {item.status === 'pending' && (
                    <span className="rounded-full bg-secondary px-2 py-1">{t('pendingReview')}</span>
                  )}
                  {item.distanceMeters !== undefined && (
                    <span className="text-muted-foreground">
                      {t('distanceAway', { distance: formatDistance(item.distanceMeters, format) })}
                    </span>
                  )}
                </div>
                {item.href && (
                  <Link href={item.href} className="text-sm font-medium">
                    {t('viewDetails')}
                  </Link>
                )}
              </div>
            </Popup>
          )}
        </Marker>
      ))}
      {userLocation && (
        <>
          <Circle
            center={[userLocation.latitude, userLocation.longitude]}
            radius={radius}
            pathOptions={{ color: MAP_MARKER_COLORS.user, fillColor: MAP_MARKER_COLORS.user, fillOpacity: 0.1 }}
          />
          <Marker
            position={[userLocation.latitude, userLocation.longitude]}
            icon={L.divIcon({
              className: 'streetcare-user-marker',
              html: `<span style="display:block;width:16px;height:16px;border:3px solid white;border-radius:50%;background:${MAP_MARKER_COLORS.user};box-shadow:0 1px 5px #0008"></span>`,
              iconSize: [16, 16],
              iconAnchor: [8, 8],
            })}
          />
        </>
      )}
    </MapContainer>
  );
}
