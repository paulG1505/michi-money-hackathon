import type { Decision } from '@domain/game-state/decision';
import type { ResolvedProfile } from '@domain/player-profile/player-profile';
import { CROMOS, type Cromo, type CromoId } from './cromo';

export interface CromoPick {
  readonly cromo: Cromo;
  readonly id: CromoId;
  readonly highlight: string | undefined;
}

export function pickCromo(decisions: readonly Decision[], _profile: ResolvedProfile): CromoPick {
  const totals: Record<string, number> = {};
  for (const d of decisions) {
    for (const [k, v] of Object.entries(d.cromoAffinity)) {
      totals[k] = (totals[k] ?? 0) + v;
    }
  }
  const ranked = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const winnerId = (ranked[0]?.[0] ?? 'gato-gamin') as CromoId;
  const cromo = CROMOS[winnerId];

  let bestHighlight: string | undefined;
  let bestImpact = -1;
  for (const d of decisions) {
    if (!d.highlight) continue;
    const impact =
      Math.abs(d.delta.ahorro ?? 0) +
      Math.abs(d.delta.bienestar ?? 0) +
      Math.abs(d.delta.reputacion ?? 0) +
      Math.abs(d.delta.defensa ?? 0);
    if (impact > bestImpact) {
      bestImpact = impact;
      bestHighlight = d.highlight;
    }
  }

  return { cromo, id: winnerId, highlight: bestHighlight };
}
