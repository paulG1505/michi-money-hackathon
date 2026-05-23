import type { AgeBucket } from '@domain/player-profile/age-bucket';
import type { ScoreDelta } from '@domain/game-state/score';

export interface CasaCard {
  readonly id: string;
  readonly dilema: string;
  readonly opciones: {
    readonly si: CasaOpcion;
    readonly no: CasaOpcion;
  };
}

export interface CasaOpcion {
  readonly label: string;
  readonly reaccion: string;
  readonly delta: ScoreDelta;
  readonly cromoAffinity: Readonly<Record<string, number>>;
  readonly michiMood: 'celebra' | 'desagrado' | 'triste' | 'profesor' | 'amor';
}

const KID: readonly CasaCard[] = [
  {
    id: 'casa-kid-1',
    dilema: 'Te dan $10 de mesada. ¿La gastas en dulces?',
    opciones: {
      si: { label: 'Dulces', reaccion: '¡Ricos, {nombre}! Pero se acabaron pronto.', delta: { ahorro: -5, bienestar: 5 }, cromoAffinity: { 'gato-skater': 1 }, michiMood: 'amor' },
      no: { label: 'Alcancía', reaccion: '¡Bien {nombre}! Tu alcancía está feliz.', delta: { ahorro: 10, bienestar: 0 }, cromoAffinity: { 'gato-jefe': 2, 'gato-vampiro': 1 }, michiMood: 'celebra' },
    },
  },
  {
    id: 'casa-kid-2',
    dilema: 'Tu hermano quiere parte de tu chocolate. ¿Compartes?',
    opciones: {
      si: { label: 'Comparto', reaccion: '¡Generoso, {nombre}!', delta: { reputacion: 10, bienestar: 3 }, cromoAffinity: { 'gato-artista': 1 }, michiMood: 'celebra' },
      no: { label: 'Es mío', reaccion: 'A veces compartir hace bien...', delta: { reputacion: -5 }, cromoAffinity: { 'gato-vampiro': 2 }, michiMood: 'desagrado' },
    },
  },
  {
    id: 'casa-kid-3',
    dilema: 'Encuentras $5 en el patio. ¿Los guardas?',
    opciones: {
      si: { label: 'Guardar', reaccion: 'Bien pensado, {nombre}.', delta: { ahorro: 5 }, cromoAffinity: { 'gato-jefe': 1 }, michiMood: 'profesor' },
      no: { label: 'Preguntar de quién es', reaccion: '¡Honesto, {nombre}!', delta: { reputacion: 15 }, cromoAffinity: { 'gato-artista': 2 }, michiMood: 'amor' },
    },
  },
];

const TWEEN: readonly CasaCard[] = [
  {
    id: 'casa-tween-1',
    dilema: 'Tu amigo Lucas te pide $50 prestados para un videojuego. ¿Le prestas?',
    opciones: {
      si: { label: 'Prestar', reaccion: 'Confiaste en Lucas, {nombre}. ¿Te pagará?', delta: { ahorro: -50, reputacion: 10 }, cromoAffinity: { 'gato-artista': 1, 'gato-skater': 1 }, michiMood: 'profesor' },
      no: { label: 'No prestar', reaccion: 'A veces decir no protege la amistad.', delta: { reputacion: -5 }, cromoAffinity: { 'gato-jefe': 2 }, michiMood: 'profesor' },
    },
  },
  {
    id: 'casa-tween-2',
    dilema: 'Quieres unos audífonos de $80. Tienes $30. ¿Esperas y ahorras?',
    opciones: {
      si: { label: 'Ahorrar', reaccion: 'Paciencia, {nombre}. Eso vale oro.', delta: { ahorro: 20, bienestar: -3 }, cromoAffinity: { 'gato-jefe': 3 }, michiMood: 'profesor' },
      no: { label: 'Comprar peores', reaccion: 'A veces lo barato sale caro.', delta: { ahorro: -30, bienestar: 5 }, cromoAffinity: { 'gato-gamer': 2 }, michiMood: 'desagrado' },
    },
  },
  {
    id: 'casa-tween-3',
    dilema: 'Tu primo te ofrece cuidar a su perro un sábado por $20. ¿Aceptas?',
    opciones: {
      si: { label: 'Acepto', reaccion: '¡Trabajador, {nombre}!', delta: { ahorro: 20, bienestar: -2 }, cromoAffinity: { 'gato-jefe': 2, 'gato-kaiju': 1 }, michiMood: 'celebra' },
      no: { label: 'Prefiero descansar', reaccion: 'Descansar también está bien.', delta: { bienestar: 5 }, cromoAffinity: { 'gato-gamer': 1 }, michiMood: 'idle' as never },
    },
  },
];

const TEEN: readonly CasaCard[] = [
  {
    id: 'casa-teen-1',
    dilema: 'Te ofrecen tarjeta de crédito con $500 de límite. ¿La aceptas?',
    opciones: {
      si: { label: 'Aceptar', reaccion: 'Cuidado, {nombre}. El crédito es una herramienta, no dinero gratis.', delta: { ahorro: -10, defensa: -5 }, cromoAffinity: { 'gato-mago': 2, 'gato-cyborg': 1 }, michiMood: 'profesor' },
      no: { label: 'Rechazar', reaccion: 'Prudente, {nombre}.', delta: { defensa: 10 }, cromoAffinity: { 'gato-jefe': 2, 'gato-hacker': 1 }, michiMood: 'celebra' },
    },
  },
  {
    id: 'casa-teen-2',
    dilema: 'Un amigo te invita a invertir $100 en una "criptomoneda nueva" que "subirá 10x". ¿Inviertes?',
    opciones: {
      si: { label: 'Invertir', reaccion: 'Eso suena a estafa, {nombre}. Lo "seguro" no existe en cripto.', delta: { ahorro: -100, defensa: -10 }, cromoAffinity: { 'gato-kaiju': 1 }, michiMood: 'desagrado' },
      no: { label: 'Investigar primero', reaccion: '¡Bien, {nombre}! Buena defensa.', delta: { defensa: 15 }, cromoAffinity: { 'gato-hacker': 3, 'gato-jefe': 1 }, michiMood: 'celebra' },
    },
  },
  {
    id: 'casa-teen-3',
    dilema: 'Tu salario del primer trabajo: $300. ¿Cómo lo manejas?',
    opciones: {
      si: { label: 'Ahorro 50% e invierto', reaccion: '¡Madurez total, {nombre}!', delta: { ahorro: 30, defensa: 5 }, cromoAffinity: { 'gato-jefe': 3, 'gato-mago': 2 }, michiMood: 'celebra-pie' as never },
      no: { label: 'Lo gasto disfrutando', reaccion: 'Disfrutar está bien, {nombre}, pero piensa en mañana.', delta: { ahorro: -20, bienestar: 15 }, cromoAffinity: { 'gato-skater': 3, 'gato-gamer': 2 }, michiMood: 'amor' },
    },
  },
];

export function casaCardsFor(bucket: AgeBucket): readonly CasaCard[] {
  switch (bucket) {
    case 'kid': return KID;
    case 'tween': return TWEEN;
    case 'teen': return TEEN;
  }
}
