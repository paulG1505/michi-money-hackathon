import { describe, it, expect, beforeEach } from 'vitest';
import { readProfileFromStorage } from './use-player-profile';

describe('readProfileFromStorage', () => {
  beforeEach(() => localStorage.clear());

  it('devuelve null si no hay nada en storage', () => {
    expect(readProfileFromStorage()).toBeNull();
  });

  it('devuelve el profile si está bien formado', () => {
    localStorage.setItem(
      'michimoney:profile',
      JSON.stringify({ nombre: 'Paul', edad: 12, genero: 'M' }),
    );
    expect(readProfileFromStorage()).toEqual({
      nombre: 'Paul',
      edad: 12,
      genero: 'M',
    });
  });

  it('devuelve null si el profile es inválido', () => {
    localStorage.setItem('michimoney:profile', JSON.stringify({ nombre: '', edad: 5 }));
    expect(readProfileFromStorage()).toBeNull();
  });
});
