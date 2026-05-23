import type { AgeBucket } from '@domain/player-profile/age-bucket';
import type { ScoreDelta } from '@domain/game-state/score';

export interface Producto {
  readonly id: string;
  readonly nombre: string;
  readonly emoji: string;
  readonly precio: number;
  readonly necesidad: 'necesario' | 'deseo' | 'lujo';
}

export interface TiendaSet {
  readonly presupuesto: number;
  readonly productos: readonly Producto[];
}

const KID: TiendaSet = {
  presupuesto: 30,
  productos: [
    { id: 'k-1', nombre: 'Sandwich',    emoji: '🥪', precio: 8,  necesidad: 'necesario' },
    { id: 'k-2', nombre: 'Jugo',        emoji: '🧃', precio: 5,  necesidad: 'necesario' },
    { id: 'k-3', nombre: 'Chocolate',   emoji: '🍫', precio: 6,  necesidad: 'deseo' },
    { id: 'k-4', nombre: 'Stickers',    emoji: '⭐', precio: 10, necesidad: 'deseo' },
    { id: 'k-5', nombre: 'Juguete',     emoji: '🪀', precio: 18, necesidad: 'lujo' },
    { id: 'k-6', nombre: 'Comic',       emoji: '📚', precio: 12, necesidad: 'deseo' },
  ],
};

const TWEEN: TiendaSet = {
  presupuesto: 50,
  productos: [
    { id: 't-1', nombre: 'Sandwich',    emoji: '🥪', precio: 8,  necesidad: 'necesario' },
    { id: 't-2', nombre: 'Cuaderno',    emoji: '📒', precio: 10, necesidad: 'necesario' },
    { id: 't-3', nombre: 'Audífonos',   emoji: '🎧', precio: 30, necesidad: 'lujo' },
    { id: 't-4', nombre: 'Helado',      emoji: '🍦', precio: 6,  necesidad: 'deseo' },
    { id: 't-5', nombre: 'Camiseta',    emoji: '👕', precio: 25, necesidad: 'deseo' },
    { id: 't-6', nombre: 'Snack pack',  emoji: '🥨', precio: 9,  necesidad: 'deseo' },
    { id: 't-7', nombre: 'Skin online', emoji: '🎮', precio: 15, necesidad: 'lujo' },
    { id: 't-8', nombre: 'Libro',       emoji: '📖', precio: 12, necesidad: 'deseo' },
  ],
};

const TEEN: TiendaSet = {
  presupuesto: 100,
  productos: [
    { id: 'd-1', nombre: 'Alimentos',    emoji: '🥗', precio: 25, necesidad: 'necesario' },
    { id: 'd-2', nombre: 'Transporte',   emoji: '🚌', precio: 15, necesidad: 'necesario' },
    { id: 'd-3', nombre: 'Café',         emoji: '☕', precio: 6,  necesidad: 'deseo' },
    { id: 'd-4', nombre: 'Suscripción',  emoji: '📺', precio: 15, necesidad: 'deseo' },
    { id: 'd-5', nombre: 'Curso online', emoji: '🎓', precio: 40, necesidad: 'lujo' },
    { id: 'd-6', nombre: 'Salir amigos', emoji: '🎉', precio: 30, necesidad: 'deseo' },
    { id: 'd-7', nombre: 'Ropa',         emoji: '👟', precio: 60, necesidad: 'lujo' },
    { id: 'd-8', nombre: 'Ahorro fondo', emoji: '🏦', precio: 20, necesidad: 'necesario' },
  ],
};

export function tiendaSetFor(bucket: AgeBucket): TiendaSet {
  switch (bucket) {
    case 'kid': return KID;
    case 'tween': return TWEEN;
    case 'teen': return TEEN;
  }
}

export function evaluarCompra(
  productos: readonly Producto[],
  carrito: readonly Producto[],
  presupuesto: number,
): { delta: ScoreDelta; cromoAffinity: Record<string, number>; highlight: string } {
  const total = carrito.reduce((acc, p) => acc + p.precio, 0);
  const restante = presupuesto - total;
  const necesarios = carrito.filter((p) => p.necesidad === 'necesario').length;
  const lujos = carrito.filter((p) => p.necesidad === 'lujo').length;
  const totalNecesarios = productos.filter((p) => p.necesidad === 'necesario').length;

  const cubrioNecesidades = necesarios >= Math.min(2, totalNecesarios);
  const ahorro = Math.max(0, restante);
  const sobregiro = restante < 0;

  const cromoAffinity: Record<string, number> = {};
  if (ahorro > presupuesto * 0.3 && cubrioNecesidades) cromoAffinity['gato-jefe'] = 3;
  if (lujos === 0 && cubrioNecesidades) cromoAffinity['gato-vampiro'] = 2;
  if (lujos >= 2) cromoAffinity['gato-skater'] = 2;
  if (sobregiro) cromoAffinity['gato-kaiju'] = 1;
  if (cubrioNecesidades && lujos === 1) cromoAffinity['gato-gamer'] = 2;

  return {
    delta: {
      ahorro: Math.round(ahorro / 3),
      bienestar: cubrioNecesidades ? 10 : -5,
      reputacion: sobregiro ? -10 : 5,
    },
    cromoAffinity,
    highlight: sobregiro
      ? 'gastaste más de lo que tenías'
      : cubrioNecesidades
        ? 'priorizaste lo necesario'
        : 'gastaste sin cubrir lo básico',
  };
}
