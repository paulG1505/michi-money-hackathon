import { describe, it, expect } from 'vitest';
import { applyDecision } from './decision';
import { createInitialScore } from './score';

describe('applyDecision', () => {
  it('suma el delta de la opción elegida al score', () => {
    const score = createInitialScore();
    const decision = {
      cartaId: 'casa-1',
      opcionElegida: 'si',
      delta: { ahorro: -50, reputacion: 10 },
      cromoAffinity: { 'gato-skater': 2 },
    } as const;
    const next = applyDecision(score, decision);
    expect(next.score.ahorro).toBe(-50);
    expect(next.score.reputacion).toBe(10);
    expect(next.decisions).toHaveLength(1);
  });
});
