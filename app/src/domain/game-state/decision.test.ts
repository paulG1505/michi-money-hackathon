import { describe, it, expect } from 'vitest';
import { applyDecision } from './decision';
import { createInitialScore } from './score';

describe('applyDecision', () => {
  it('suma el delta de la opción elegida al score (clampeado al rango)', () => {
    const score = createInitialScore(); // {ahorro:80, bienestar:60, reputacion:60, defensa:0}
    const decision = {
      cartaId: 'casa-1',
      opcionElegida: 'si',
      delta: { ahorro: -50, reputacion: 10 },
      cromoAffinity: { 'gato-skater': 2 },
    } as const;
    const next = applyDecision(score, decision);
    expect(next.score.ahorro).toBe(30);
    expect(next.score.reputacion).toBe(70);
    expect(next.decisions).toHaveLength(1);
  });
});
