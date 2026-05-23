import type { Score, ScoreDelta } from './score';
import { applyDelta, clampScore } from './score';

export interface Decision {
  readonly cartaId: string;
  readonly opcionElegida: string;
  readonly delta: ScoreDelta;
  readonly cromoAffinity: Readonly<Record<string, number>>;
  readonly highlight?: string;
}

export interface GameProgress {
  readonly score: Score;
  readonly decisions: readonly Decision[];
}

export function applyDecision(
  score: Score,
  decision: Decision,
  prev: readonly Decision[] = [],
): GameProgress {
  return {
    score: clampScore(applyDelta(score, decision.delta)),
    decisions: [...prev, decision],
  };
}
