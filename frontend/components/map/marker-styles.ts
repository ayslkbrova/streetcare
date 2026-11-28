export const MAP_MARKER_COLORS = {
  injured: 'var(--destructive)',
  lost: '#f59e0b',
  found: '#22c55e',
  shelter: '#3b82f6',
  pendingShelter: '#9ca3af',
  user: '#2563eb',
  selected: '#2563eb',
} as const;

export type MapItemType = 'injured' | 'lostFound' | 'shelter';

export function getMapMarkerColor(type: MapItemType, status?: string): string {
  if (type === 'lostFound') return status === 'found' ? MAP_MARKER_COLORS.found : MAP_MARKER_COLORS.lost;
  if (type === 'shelter' && status === 'pending') return MAP_MARKER_COLORS.pendingShelter;
  return MAP_MARKER_COLORS[type];
}
