import { describe, it, expect } from 'vitest';
import { pickCromo } from './pick-cromo';
import type { Decision } from '@domain/game-state/decision';
import type { ResolvedProfile } from '@domain/player-profile/player-profile';

const profile: ResolvedProfile = { nombre: 'Paul', edad: 12, genero: 'M', bucket: 'tween' };

describe('pickCromo', () => {
  it('elige el cromo con mayor afinidad acumulada', () => {
    const decisions: Decision[] = [
      { cartaId: 'a', opcionElegida: 'si', delta: {}, cromoAffinity: { 'gato-jefe': 3 } },
      { cartaId: 'b', opcionElegida: 'no', delta: {}, cromoAffinity: { 'gato-jefe': 1, 'gato-hacker': 2 } },
    ];
    expect(pickCromo(decisions, profile).id).toBe('gato-jefe');
  });

  it('usa Gato Gamin como default cuando no hay afinidades', () => {
    expect(pickCromo([], profile).id).toBe('gato-gamin');
  });

  it('devuelve la decisión con mayor impacto absoluto como highlight', () => {
    const decisions: Decision[] = [
      { cartaId: 'a', opcionElegida: 'si', delta: { ahorro: 5 }, cromoAffinity: { 'gato-jefe': 1 }, highlight: 'baja' },
      { cartaId: 'b', opcionElegida: 'si', delta: { ahorro: 50, defensa: 10 }, cromoAffinity: { 'gato-jefe': 1 }, highlight: 'alta' },
    ];
    expect(pickCromo(decisions, profile).highlight).toBe('alta');
  });
});
