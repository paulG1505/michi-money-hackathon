import { describe, it, expect } from 'vitest';
import { createInitialScore, applyDelta, clampScore } from './score';

describe('Score', () => {
  it('arranca con valores positivos (Paul 80/60/60/0)', () => {
    expect(createInitialScore()).toEqual({
      ahorro: 80,
      bienestar: 60,
      reputacion: 60,
      defensa: 0,
    });
  });

  it('suma deltas correctamente', () => {
    const s = createInitialScore();
    const next = applyDelta(s, { ahorro: 10, bienestar: -5 });
    expect(next).toEqual({ ahorro: 90, bienestar: 55, reputacion: 60, defensa: 0 });
  });

  it('clampea ahorro al rango [0, 200] y los otros a [0, 100]', () => {
    expect(clampScore({ ahorro: 250, bienestar: -20, reputacion: 150, defensa: -5 })).toEqual({
      ahorro: 200,
      bienestar: 0,
      reputacion: 100,
      defensa: 0,
    });
  });
});
