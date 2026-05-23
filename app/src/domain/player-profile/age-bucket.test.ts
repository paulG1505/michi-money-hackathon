import { describe, it, expect } from 'vitest';
import { getAgeBucket } from './age-bucket';

describe('getAgeBucket', () => {
  it('devuelve "kid" para 8-10 años', () => {
    expect(getAgeBucket(8)).toBe('kid');
    expect(getAgeBucket(10)).toBe('kid');
  });
  it('devuelve "tween" para 11-14 años', () => {
    expect(getAgeBucket(11)).toBe('tween');
    expect(getAgeBucket(14)).toBe('tween');
  });
  it('devuelve "teen" para 15-18 años', () => {
    expect(getAgeBucket(15)).toBe('teen');
    expect(getAgeBucket(18)).toBe('teen');
  });
  it('lanza error fuera de rango', () => {
    expect(() => getAgeBucket(7)).toThrow();
    expect(() => getAgeBucket(19)).toThrow();
  });
});
