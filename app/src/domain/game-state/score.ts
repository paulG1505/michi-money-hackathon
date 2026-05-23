export interface Score {
  readonly ahorro: number;
  readonly bienestar: number;
  readonly reputacion: number;
  readonly defensa: number;
}

export type ScoreDelta = Partial<Score>;

export function createInitialScore(): Score {
  return { ahorro: 0, bienestar: 0, reputacion: 0, defensa: 0 };
}

export function applyDelta(score: Score, delta: ScoreDelta): Score {
  return {
    ahorro: score.ahorro + (delta.ahorro ?? 0),
    bienestar: score.bienestar + (delta.bienestar ?? 0),
    reputacion: score.reputacion + (delta.reputacion ?? 0),
    defensa: score.defensa + (delta.defensa ?? 0),
  };
}

export function clampScore(score: Score): Score {
  const c = (v: number): number => Math.max(-100, Math.min(100, v));
  return {
    ahorro: c(score.ahorro),
    bienestar: c(score.bienestar),
    reputacion: c(score.reputacion),
    defensa: c(score.defensa),
  };
}
