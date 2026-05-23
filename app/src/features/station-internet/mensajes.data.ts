import type { AgeBucket } from '@domain/player-profile/age-bucket';

export interface PreviewLine {
  readonly text: string;
  readonly sus: boolean;
  readonly hint?: string;
}

export interface MensajeInternet {
  readonly id: string;
  readonly remitente: string;
  readonly avatar: string;
  readonly preview?: PreviewLine;
  readonly template: string;
}

export interface Token {
  readonly key: number;
  readonly text: string;
  readonly sus: boolean;
  readonly hint?: string;
  readonly isWhitespace: boolean;
}

const TOKEN_RE = /\{([^|}]+)(?:\|([^}]+))?\}/g;

export function tokenize(template: string): readonly Token[] {
  const tokens: Token[] = [];
  let pos = 0;
  let key = 0;

  function pushPlain(s: string): void {
    for (const part of s.split(/(\s+)/)) {
      if (part.length === 0) continue;
      tokens.push({
        key: key++,
        text: part,
        sus: false,
        isWhitespace: /^\s+$/.test(part),
      });
    }
  }

  TOKEN_RE.lastIndex = 0;
  let m: RegExpExecArray | null = TOKEN_RE.exec(template);
  while (m !== null) {
    if (m.index > pos) pushPlain(template.slice(pos, m.index));
    const word = m[1] ?? '';
    const hint = m[2];
    tokens.push({
      key: key++,
      text: word,
      sus: true,
      hint,
      isWhitespace: false,
    });
    pos = TOKEN_RE.lastIndex;
    m = TOKEN_RE.exec(template);
  }
  if (pos < template.length) pushPlain(template.slice(pos));

  return tokens;
}

export function countSus(tokens: readonly Token[]): number {
  return tokens.filter((t) => t.sus).length;
}

const KID: readonly MensajeInternet[] = [
  {
    id: 'k-1',
    remitente: 'Amigo123',
    avatar: '👾',
    template:
      'Pásame tu {clave del juego|nunca compartas claves de juego} y te doy {items secretos|premios fáciles son trampa} ✨',
  },
  {
    id: 'k-2',
    remitente: '¡Premio!',
    avatar: '🎁',
    preview: { text: 'gana-monedas.xyz', sus: true, hint: 'links raros = trampa' },
    template:
      '¡Felicidades! {Ganaste 100 monedas|premios sin razón = sospecha}. {Dale clic ahora|urgencia falsa} ⚡',
  },
  {
    id: 'k-3',
    remitente: 'Mamá',
    avatar: '👩',
    template: 'No olvides tu lonchera, te quiero ❤️',
  },
  {
    id: 'k-4',
    remitente: 'Desconocido',
    avatar: '👤',
    template:
      'Hola pequeño, soy amigo de tu papá. {Dime dónde vives|nunca des tu dirección} y voy por ti.',
  },
];

const TWEEN: readonly MensajeInternet[] = [
  {
    id: 't-1',
    remitente: 'Banco-Atlas',
    avatar: '🏦',
    preview: { text: 'banco-atlasseguro.com', sus: true, hint: 'dominio con typo, no es oficial' },
    template:
      'ATENCIÓN: Tu cuenta será {bloqueada|urgencia falsa} en {24 horas|plazo corto sospechoso}. Ingresa tu {contraseña|los bancos no piden claves por SMS} aquí.',
  },
  {
    id: 't-2',
    remitente: 'Tío Carlos',
    avatar: '🧓',
    template:
      'Estoy en problemas, mándame {$200 ya|presión por dinero}, te pago {el sábado|prometer pago rápido es típico de estafa}. Por favor 🙏',
  },
  {
    id: 't-3',
    remitente: '+999 887766',
    avatar: '📵',
    template:
      'GANASTE un {iPhone 17|premios irreales} 🎉 {RECLAMA YA|urgencia} en este {link|nunca abras links de desconocidos} antes que se acabe.',
  },
  {
    id: 't-4',
    remitente: 'Sofía',
    avatar: '👧',
    template: '¿Vienes a estudiar el sábado? Llevo galletas 🍪',
  },
];

const TEEN: readonly MensajeInternet[] = [
  {
    id: 'd-1',
    remitente: 'RRHH-Empleo',
    avatar: '💼',
    preview: { text: 'empleo-rapido-2026.xyz', sus: true, hint: 'dominio raro, no corporativo' },
    template:
      'Quedaste {seleccionado|sin entrevista previa = sospecha}. Paga {$50|empleos legítimos NUNCA piden pago} para {activar tu contrato|patrón clásico de fraude laboral}.',
  },
  {
    id: 'd-2',
    remitente: 'Cripto Coach 🚀',
    avatar: '📈',
    template:
      'Invierte {$100|montos chicos para ganar tu confianza} y duplícalos en {24h|rendimiento imposible}. {GARANTIZADO|nadie garantiza retornos en inversión}. Cupos limitados ⏰',
  },
  {
    id: 'd-3',
    remitente: 'Carla 💕',
    avatar: '💋',
    preview: { text: 'mis-fotos-privadas.xyz', sus: true, hint: 'dominio sospechoso' },
    template:
      'Hola guapo 😘 te conocí ayer en el cumple y me encantaste. {Mira mis fotos privadas|trampa de malware} aquí, no le digas a nadie 🤫',
  },
  {
    id: 'd-4',
    remitente: 'Banco Atlas',
    avatar: '🏦',
    preview: { text: '0800-123-456', sus: false },
    template:
      'Movimiento de $230 detectado en tu tarjeta. Si no fuiste tú, llama al número oficial impreso en tu tarjeta.',
  },
];

export function mensajesFor(b: AgeBucket): readonly MensajeInternet[] {
  switch (b) {
    case 'kid':
      return KID;
    case 'tween':
      return TWEEN;
    case 'teen':
      return TEEN;
  }
}
