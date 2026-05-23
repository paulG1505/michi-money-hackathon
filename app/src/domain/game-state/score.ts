export interface Score {
  readonly ahorro: number;
  readonly bienestar: number;
  readonly reputacion: number;
  readonly defensa: number;
}

export type ScoreDelta = Partial<Score>;

export const SCORE_RANGES = {
  ahorro: { min: 0, max: 200 },
  bienestar: { min: 0, max: 100 },
  reputacion: { min: 0, max: 100 },
  defensa: { min: 0, max: 100 },
} as const;

export function createInitialScore(): Score {
  return { ahorro: 80, bienestar: 60, reputacion: 60, defensa: 0 };
}

export function applyDelta(score: Score, delta: ScoreDelta): Score {
  return {
    ahorro: score.ahorro + (delta.ahorro ?? 0),
    bienestar: score.bienestar + (delta.bienestar ?? 0),
    reputacion: score.reputacion + (delta.reputacion ?? 0),
    defensa: score.defensa + (delta.defensa ?? 0),
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function clampScore(score: Score): Score {
  return {
    ahorro: clamp(score.ahorro, SCORE_RANGES.ahorro.min, SCORE_RANGES.ahorro.max),
    bienestar: clamp(score.bienestar, SCORE_RANGES.bienestar.min, SCORE_RANGES.bienestar.max),
    reputacion: clamp(score.reputacion, SCORE_RANGES.reputacion.min, SCORE_RANGES.reputacion.max),
    defensa: clamp(score.defensa, SCORE_RANGES.defensa.min, SCORE_RANGES.defensa.max),
  };
}
