'use client';

import { useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import type { MapCoordinates } from './map-types';
import { MAP_MARKER_COLORS } from './marker-styles';
import 'leaflet/dist/leaflet.css';

const BAKU: MapCoordinates = { latitude: 40.4093, longitude: 49.8671 };

function SelectPointOnClick({ onPick }: { onPick: (point: MapCoordinates) => void }) {
  useMapEvents({
    click(event) {
      onPick({ latitude: event.latlng.lat, longitude: event.latlng.lng });
    },
  });
  return null;
}

function PickerViewport({ value }: { value: MapCoordinates | null }) {
  const map = useMap();
  useEffect(() => {
    if (value) map.setView([value.latitude, value.longitude], Math.max(map.getZoom(), 14));
  }, [map, value]);
  return null;
}

function DraggablePin({
  value,
  onPick,
}: {
  value: MapCoordinates;
  onPick: (point: MapCoordinates) => void;
}) {
  const markerRef = useRef<L.Marker>(null);
  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (!marker) return;
        const point = marker.getLatLng();
        onPick({ latitude: point.lat, longitude: point.lng });
      },
    }),
    [onPick],
  );
  const icon = useMemo(() => L.divIcon({
    className: 'streetcare-picker-marker',
    html: `<span style="display:block;width:30px;height:30px;border:3px solid white;border-radius:50% 50% 50% 0;background:${MAP_MARKER_COLORS.selected};box-shadow:0 2px 6px #0005;transform:rotate(-45deg)"></span>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
  }), []);

  return (
    <Marker
      ref={markerRef}
      position={[value.latitude, value.longitude]}
      icon={icon}
      draggable
      eventHandlers={eventHandlers}
    />
  );
}

export default function LocationPickerMap({
  value,
  onPick,
}: {
  value: MapCoordinates | null;
  onPick: (point: MapCoordinates) => void;
}) {
  return (
    <MapContainer
      center={[BAKU.latitude, BAKU.longitude]}
      zoom={12}
      scrollWheelZoom={false}
      className="h-full w-full"
    >
      <PickerViewport value={value} />
      <SelectPointOnClick onPick={onPick} />
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="© OpenStreetMap contributors"
      />
      {value && <DraggablePin value={value} onPick={onPick} />}
    </MapContainer>
  );
}
