import type { AgeBucket } from '@domain/player-profile/age-bucket';

export interface BancoConfig {
  readonly duracionMs: number;
  readonly velocidad: number;       // px/seg
  readonly intervaloSpawnMs: number;
  readonly proporcionTentacion: number; // 0..1
}

const MAP: Record<AgeBucket, BancoConfig> = {
  kid:   { duracionMs: 25000, velocidad: 90,  intervaloSpawnMs: 700, proporcionTentacion: 0.4 },
  tween: { duracionMs: 25000, velocidad: 120, intervaloSpawnMs: 550, proporcionTentacion: 0.5 },
  teen:  { duracionMs: 25000, velocidad: 150, intervaloSpawnMs: 450, proporcionTentacion: 0.55 },
};

export function bancoConfigFor(b: AgeBucket): BancoConfig {
  return MAP[b];
}

export const TENTACIONES = ['🍭', '🎮', '📱', '🍩', '🛍️'] as const;
