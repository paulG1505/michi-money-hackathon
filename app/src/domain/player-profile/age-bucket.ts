export type AgeBucket = 'kid' | 'tween' | 'teen';

export function getAgeBucket(age: number): AgeBucket {
  if (age >= 8 && age <= 10) return 'kid';
  if (age >= 11 && age <= 14) return 'tween';
  if (age >= 15 && age <= 18) return 'teen';
  throw new Error(`Edad fuera de rango soportado (8-18): ${age}`);
}
