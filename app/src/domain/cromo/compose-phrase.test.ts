import { describe, it, expect } from 'vitest';
import { composeMichiPhrase } from './compose-phrase';
import { CROMOS } from './cromo';

describe('composeMichiPhrase', () => {
  it('interpola nombre y highlight', () => {
    const phrase = composeMichiPhrase(CROMOS['gato-hacker'], 'Paul', 'detectaste todas las trampas');
    expect(phrase).toContain('Paul');
    expect(phrase).toContain('detectaste todas las trampas');
  });

  it('si no hay highlight usa un fallback genérico', () => {
    const phrase = composeMichiPhrase(CROMOS['gato-mago'], 'Ana', undefined);
    expect(phrase).toContain('Ana');
    expect(phrase).not.toContain('{highlight}');
  });
});
