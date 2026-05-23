export type ScreenName =
  | 'onboarding-name'
  | 'onboarding-meta'
  | 'generating'
  | 'world-map'
  | 'station-casa'
  | 'station-tienda'
  | 'station-banco'
  | 'station-internet'
  | 'cierre';

export type StationName = Extract<ScreenName, `station-${string}`>;

export const STATIONS: readonly StationName[] = [
  'station-casa',
  'station-tienda',
  'station-banco',
  'station-internet',
] as const;
