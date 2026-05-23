import { describe, it, expect } from 'vitest';
import { createInitialScore, applyDelta, clampScore } from './score';

describe('Score', () => {
  it('crea un score inicial en cero', () => {
    expect(createInitialScore()).toEqual({
      ahorro: 0,
      bienestar: 0,
      reputacion: 0,
      defensa: 0,
    });
  });

  it('suma deltas correctamente', () => {
    const s = createInitialScore();
    const next = applyDelta(s, { ahorro: 10, bienestar: -5 });
    expect(next).toEqual({ ahorro: 10, bienestar: -5, reputacion: 0, defensa: 0 });
  });

  it('clampea entre -100 y 100', () => {
    expect(clampScore({ ahorro: 150, bienestar: -200, reputacion: 0, defensa: 50 })).toEqual({
      ahorro: 100,
      bienestar: -100,
      reputacion: 0,
      defensa: 50,
    });
  });
});
