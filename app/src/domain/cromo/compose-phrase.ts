import type { Cromo } from './cromo';

export function composeMichiPhrase(cromo: Cromo, nombre: string, highlight: string | undefined): string {
  return cromo.fraseTemplate
    .replaceAll('{nombre}', nombre)
    .replaceAll('{highlight}', highlight ?? 'tomaste decisiones interesantes');
}
