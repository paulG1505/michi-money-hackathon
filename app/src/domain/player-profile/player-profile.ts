import type { AgeBucket } from './age-bucket';

export type Genero = 'M' | 'F' | 'O';

export interface PlayerProfile {
  readonly nombre: string;
  readonly edad: number;
  readonly genero: Genero;
}

export interface ResolvedProfile extends PlayerProfile {
  readonly bucket: AgeBucket;
}

export function isValidProfile(value: unknown): value is PlayerProfile {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.nombre === 'string' &&
    v.nombre.trim().length > 0 &&
    typeof v.edad === 'number' &&
    v.edad >= 8 &&
    v.edad <= 18 &&
    (v.genero === 'M' || v.genero === 'F' || v.genero === 'O')
  );
}
