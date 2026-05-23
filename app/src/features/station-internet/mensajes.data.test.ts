import { describe, expect, it } from 'vitest';
import { tokenize, countSus } from './mensajes.data';

describe('tokenize', () => {
  it('returns empty list for empty string', () => {
    expect(tokenize('')).toEqual([]);
  });

  it('returns plain text as non-sus tokens', () => {
    const tokens = tokenize('Hola mundo');
    expect(tokens.filter((t) => !t.isWhitespace).map((t) => t.text)).toEqual(['Hola', 'mundo']);
    expect(tokens.every((t) => !t.sus)).toBe(true);
  });

  it('extracts a sus token with no hint', () => {
    const tokens = tokenize('Toca esto {trampa}');
    const sus = tokens.filter((t) => t.sus);
    expect(sus).toHaveLength(1);
    expect(sus[0]?.text).toBe('trampa');
    expect(sus[0]?.hint).toBeUndefined();
  });

  it('extracts a sus token with hint after pipe', () => {
    const tokens = tokenize('Mira {esto|es trampa porque X}');
    const sus = tokens.filter((t) => t.sus);
    expect(sus).toHaveLength(1);
    expect(sus[0]?.text).toBe('esto');
    expect(sus[0]?.hint).toBe('es trampa porque X');
  });

  it('preserves whitespace between tokens', () => {
    const tokens = tokenize('a b');
    const ws = tokens.filter((t) => t.isWhitespace);
    expect(ws).toHaveLength(1);
    expect(ws[0]?.text).toBe(' ');
  });

  it('handles multi-word sus tokens', () => {
    const tokens = tokenize('Pásame tu {clave del juego|nunca compartas claves}');
    const sus = tokens.filter((t) => t.sus);
    expect(sus[0]?.text).toBe('clave del juego');
  });

  it('assigns unique keys to each token', () => {
    const tokens = tokenize('Hola {sus|hint} mundo');
    const keys = tokens.map((t) => t.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('countSus counts only sus tokens', () => {
    const tokens = tokenize('Hola {a|h1} y {b} z');
    expect(countSus(tokens)).toBe(2);
  });

  it('handles consecutive sus tokens', () => {
    const tokens = tokenize('{a|h1}{b|h2}');
    const sus = tokens.filter((t) => t.sus);
    expect(sus.map((t) => t.text)).toEqual(['a', 'b']);
  });

  it('preserves trailing plain text after sus token', () => {
    const tokens = tokenize('{trap|h} normal');
    const nonWs = tokens.filter((t) => !t.isWhitespace);
    expect(nonWs.map((t) => t.text)).toEqual(['trap', 'normal']);
  });
});
