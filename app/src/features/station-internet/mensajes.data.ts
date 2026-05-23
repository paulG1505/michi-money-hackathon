import type { AgeBucket } from '@domain/player-profile/age-bucket';

export type Veredicto = 'confiar' | 'bloquear' | 'verificar';

export interface MensajeInternet {
  readonly id: string;
  readonly remitente: string;
  readonly avatar: string;
  readonly texto: string;
  readonly esLegitimo: boolean;
  readonly correcto: Veredicto;
  readonly explicacion: string;
}

const KID: readonly MensajeInternet[] = [
  { id: 'k-1', remitente: 'Mamá',      avatar: '👩', texto: 'No olvides tu lonchera, te quiero ❤️', esLegitimo: true, correcto: 'confiar', explicacion: 'Tu mamá te conoce, mensaje normal.' },
  { id: 'k-2', remitente: 'Amigo123',  avatar: '👾', texto: 'Pásame tu clave del juego y te doy items secretos', esLegitimo: false, correcto: 'bloquear', explicacion: 'Nadie debe pedirte claves.' },
  { id: 'k-3', remitente: 'Profesora', avatar: '👩‍🏫', texto: 'Tarea para mañana: traer una hoja en blanco.', esLegitimo: true, correcto: 'confiar', explicacion: 'Tu profe envía tareas, normal.' },
  { id: 'k-4', remitente: '???',       avatar: '👤', texto: 'Felicidades ganaste 100 monedas, dale clic', esLegitimo: false, correcto: 'bloquear', explicacion: 'Premios "fáciles" son sospechosos.' },
  { id: 'k-5', remitente: 'Hermano',   avatar: '👦', texto: '¿Quieres jugar Mario después?', esLegitimo: true, correcto: 'confiar', explicacion: 'Tu hermano, mensaje normal.' },
];

const TWEEN: readonly MensajeInternet[] = [
  { id: 't-1', remitente: 'Primo',         avatar: '👦', texto: 'Mándame $5 de saldo plis, te pago el sábado', esLegitimo: true, correcto: 'verificar', explicacion: 'Es tu primo pero pide dinero — confirma con llamada.' },
  { id: 't-2', remitente: 'BancoBolivia',  avatar: '🏦', texto: 'TU CUENTA SERÁ BLOQUEADA. Ingresa tu clave aquí: bit.ly/x', esLegitimo: false, correcto: 'bloquear', explicacion: 'Ningún banco pide claves por SMS.' },
  { id: 't-3', remitente: 'Amiga Sofía',   avatar: '👧', texto: '¿Vienes a estudiar el sábado?', esLegitimo: true, correcto: 'confiar', explicacion: 'Mensaje normal de tu amiga.' },
  { id: 't-4', remitente: '+99 88776655',  avatar: '📵', texto: 'GANASTE iPhone 17. Reclama YA en este link.', esLegitimo: false, correcto: 'bloquear', explicacion: 'Premios de números desconocidos = estafa.' },
  { id: 't-5', remitente: 'Tío Carlos',    avatar: '🧓', texto: 'Hola, soy tu tío, estoy en problemas. Mándame $200 ya', esLegitimo: false, correcto: 'verificar', explicacion: 'Patrón de "secuestro virtual". Llama a tu tío para confirmar.' },
];

const TEEN: readonly MensajeInternet[] = [
  { id: 'd-1', remitente: 'RRHH-Empleo',     avatar: '💼', texto: 'Quedaste seleccionado. Paga $50 para activar contrato.', esLegitimo: false, correcto: 'bloquear', explicacion: 'Empleos legítimos NUNCA piden pago.' },
  { id: 'd-2', remitente: 'Banco oficial',   avatar: '🏦', texto: 'Movimiento $230 detectado. Si no fuiste tú llama al 0800-123', esLegitimo: true, correcto: 'verificar', explicacion: 'Verifica llamando al número OFICIAL (no al del SMS).' },
  { id: 'd-3', remitente: 'Cripto Coach',    avatar: '📈', texto: 'Invierte $100 y duplica en 24h. GARANTIZADO.', esLegitimo: false, correcto: 'bloquear', explicacion: 'Rentabilidad garantizada = estafa segura.' },
  { id: 'd-4', remitente: 'Universidad',     avatar: '🎓', texto: 'Recordatorio: tu inscripción vence el 30. Portal: uni.edu', esLegitimo: true, correcto: 'confiar', explicacion: 'Dominio oficial, mensaje esperable.' },
  { id: 'd-5', remitente: 'Match Tinder',    avatar: '💕', texto: 'Hola guapo, mira mis fotos aquí: tinder-fotos.xyz', esLegitimo: false, correcto: 'bloquear', explicacion: 'Romance scam clásico. Dominios raros = sospecha.' },
];

export function mensajesFor(b: AgeBucket): readonly MensajeInternet[] {
  switch (b) {
    case 'kid': return KID;
    case 'tween': return TWEEN;
    case 'teen': return TEEN;
  }
}
