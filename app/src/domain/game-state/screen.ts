export type ScreenName =
  | 'generating'
  | 'world-map'
  | 'station-casa'
  | 'station-tienda'
  | 'station-banco'
  | 'station-internet'
  | 'envelope-reveal'
  | 'cromo-card';

export type StationName = Extract<ScreenName, `station-${string}`>;

export const STATIONS: readonly StationName[] = [
  'station-casa',
  'station-tienda',
  'station-banco',
  'station-internet',
] as const;
