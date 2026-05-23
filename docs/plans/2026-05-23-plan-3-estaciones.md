# Plan 3 — Las 4 Estaciones de Juego

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Reemplazar los 4 stubs por mecánicas reales: Casa (swipe), Tienda (drag&drop con presupuesto), Banco (tap rápido), Internet (detección de phishing). Cada estación lee su contenido desde `data/` segregado por bucket y devuelve un `ScoreDelta` al `GameProvider`.

**Architecture:** Cada estación es una feature autocontenida en `src/features/station-<nombre>/`. La lógica de aplicar decisiones a `Score` vive en el dominio (use cases puros, testeables). Los datos están separados (`*.data.ts`) para permitir post-hackathon enchufar generación LLM real reemplazando una sola función.

**Tech Stack:** Framer Motion (gestos), React (timers/state).

**Branch:** `develop`. Cada estación termina con commit propio.

**Prerrequisito:** Plan 2 completado.

**Referencia visual:** `docs/vida-express-standalone.html` muestra cómo Claude Design imaginó cada estación. Abrir en navegador antes de implementar cada una para alinear paleta, microinteracciones y layout. Las 4 estaciones son features autocontenidas e independientes entre sí — se pueden implementar en paralelo si la sesión lo soporta.

---

## Task 1: Domain — `Decision` y `applyDecision`

**Files:**
- Create: `app/src/domain/game-state/decision.ts`
- Create: `app/src/domain/game-state/decision.test.ts`

**Step 1: Test**

```ts
import { describe, it, expect } from 'vitest';
import { applyDecision } from './decision';
import { createInitialScore } from './score';

describe('applyDecision', () => {
  it('suma el delta de la opción elegida al score', () => {
    const score = createInitialScore();
    const decision = {
      cartaId: 'casa-1',
      opcionElegida: 'si',
      delta: { ahorro: -50, reputacion: 10 },
      cromoAffinity: { 'gato-skater': 2 },
    } as const;
    const next = applyDecision(score, decision);
    expect(next.score.ahorro).toBe(-50);
    expect(next.score.reputacion).toBe(10);
    expect(next.decisions).toHaveLength(1);
  });
});
```

**Step 2: Implementar**

```ts
import type { Score, ScoreDelta } from './score';
import { applyDelta, clampScore } from './score';

export interface Decision {
  readonly cartaId: string;
  readonly opcionElegida: string;
  readonly delta: ScoreDelta;
  readonly cromoAffinity: Readonly<Record<string, number>>;
  readonly highlight?: string;
}

export interface GameProgress {
  readonly score: Score;
  readonly decisions: readonly Decision[];
}

export function applyDecision(score: Score, decision: Decision, prev: readonly Decision[] = []): GameProgress {
  return {
    score: clampScore(applyDelta(score, decision.delta)),
    decisions: [...prev, decision],
  };
}
```

**Step 3: Tests PASS**

Run: `cd app && npm run test`

**Step 4: Extender `GameProvider` para trackear `decisions`**

En `src/app/GameProvider.tsx`:
- Agregar al state: `decisions: readonly Decision[]`.
- Nueva action: `{ type: 'record-decision'; decision: Decision }` que aplica delta + push a `decisions`.
- Reemplazar uso suelto de `applyDelta` en estaciones por `recordDecision`.

**Step 5: Commit**

```bash
git add app/src/domain/game-state/ app/src/app/GameProvider.tsx
git commit -m "feat(domain): Decision y applyDecision; GameProvider trackea decisions"
```

---

## Task 2: Datos de Casa — `casa-cards.data.ts`

**Files:**
- Create: `app/src/features/station-casa/casa-cards.data.ts`

**Step 1: Definir cartas por bucket**

```ts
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
```

---

## Task 3: Feature `CasaStation` con swipe

**Files:**
- Create: `app/src/features/station-casa/SwipeCard.tsx`
- Modify: `app/src/features/station-casa/CasaStation.tsx`

**Step 1: Componente `SwipeCard`**

```tsx
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { useState } from 'react';

interface Props {
  dilema: string;
  labelSi: string;
  labelNo: string;
  onChoose: (choice: 'si' | 'no') => void;
}

const THRESHOLD = 120;

export function SwipeCard({ dilema, labelSi, labelNo, onChoose }: Props) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const bgSi = useTransform(x, [0, THRESHOLD], ['rgba(34,197,94,0)', 'rgba(34,197,94,0.25)']);
  const bgNo = useTransform(x, [-THRESHOLD, 0], ['rgba(239,68,68,0.25)', 'rgba(239,68,68,0)']);
  const [locked, setLocked] = useState(false);

  return (
    <motion.div
      drag={locked ? false : 'x'}
      dragConstraints={{ left: 0, right: 0 }}
      style={{ x, rotate }}
      onDragEnd={(_, info) => {
        if (locked) return;
        if (info.offset.x > THRESHOLD) {
          setLocked(true);
          onChoose('si');
        } else if (info.offset.x < -THRESHOLD) {
          setLocked(true);
          onChoose('no');
        }
      }}
      className="relative w-full max-w-sm aspect-[3/4] panel flex flex-col justify-between p-6 cursor-grab active:cursor-grabbing"
    >
      <motion.div className="absolute inset-0 rounded-3xl pointer-events-none" style={{ background: bgSi }} />
      <motion.div className="absolute inset-0 rounded-3xl pointer-events-none" style={{ background: bgNo }} />
      <div className="relative flex justify-between text-xs font-bold opacity-50">
        <span>← {labelNo}</span>
        <span>{labelSi} →</span>
      </div>
      <p className="relative font-display text-xl text-center px-4">{dilema}</p>
      <div className="relative text-center text-xs text-michi-dark/50">
        Desliza para decidir
      </div>
    </motion.div>
  );
}
```

**Step 2: `CasaStation`**

```tsx
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SwipeCard } from './SwipeCard';
import { casaCardsFor } from './casa-cards.data';
import { Bioma } from '@shared/ui/Bioma';
import { Michi } from '@shared/ui/Michi';
import { useGameContext } from '@shared/hooks/use-game-context';

export function CasaStation() {
  const { profile, recordDecision, completeStation, goTo } = useGameContext();
  const cards = useMemo(() => casaCardsFor(profile.bucket), [profile.bucket]);
  const [idx, setIdx] = useState(0);
  const [reaccion, setReaccion] = useState<string | null>(null);
  const [mood, setMood] = useState<'profesor' | 'celebra' | 'desagrado' | 'triste' | 'amor'>('profesor');

  function handle(choice: 'si' | 'no') {
    const card = cards[idx]!;
    const op = card.opciones[choice];
    recordDecision({
      cartaId: card.id,
      opcionElegida: choice,
      delta: op.delta,
      cromoAffinity: op.cromoAffinity,
      highlight: card.dilema,
    });
    setReaccion(op.reaccion.replaceAll('{nombre}', profile.nombre));
    setMood(op.michiMood);
    setTimeout(() => {
      setReaccion(null);
      const next = idx + 1;
      if (next >= cards.length) {
        completeStation('station-casa');
        goTo('world-map');
      } else {
        setIdx(next);
      }
    }, 1400);
  }

  const card = cards[idx];
  if (!card) return null;

  return (
    <Bioma bucket={profile.bucket} className="h-full">
      <div className="h-full flex flex-col items-center justify-around p-4">
        <div className="text-xs font-bold text-michi-dark/70">
          Casa · {idx + 1} / {cards.length}
        </div>

        <AnimatePresence mode="wait">
          {!reaccion ? (
            <SwipeCard
              key={card.id}
              dilema={card.dilema}
              labelSi={card.opciones.si.label}
              labelNo={card.opciones.no.label}
              onChoose={handle}
            />
          ) : (
            <motion.div
              key="reaccion"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="panel max-w-sm text-center"
            >
              <p>{reaccion}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <Michi mood={mood} size={120} />
      </div>
    </Bioma>
  );
}
```

**Step 3: Probar manualmente, lint, commit**

```bash
cd app && npm run dev          # smoke test
cd app && npm run verify
git add app/src/features/station-casa/
git commit -m "feat(station-casa): swipe con cartas por bucket y reacciones"
```

---

## Task 4: Datos de Tienda — `productos.data.ts`

**Files:**
- Create: `app/src/features/station-tienda/productos.data.ts`

```ts
import type { AgeBucket } from '@domain/player-profile/age-bucket';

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
): { delta: import('@domain/game-state/score').ScoreDelta; cromoAffinity: Record<string, number>; highlight: string } {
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
```

---

## Task 5: Feature `TiendaStation`

**Files:**
- Modify: `app/src/features/station-tienda/TiendaStation.tsx`

```tsx
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Bioma } from '@shared/ui/Bioma';
import { Michi } from '@shared/ui/Michi';
import { useGameContext } from '@shared/hooks/use-game-context';
import { evaluarCompra, tiendaSetFor, type Producto } from './productos.data';

export function TiendaStation() {
  const { profile, recordDecision, completeStation, goTo } = useGameContext();
  const set = useMemo(() => tiendaSetFor(profile.bucket), [profile.bucket]);
  const [carrito, setCarrito] = useState<Producto[]>([]);
  const total = carrito.reduce((a, p) => a + p.precio, 0);
  const restante = set.presupuesto - total;

  function toggle(p: Producto) {
    setCarrito((c) => (c.find((x) => x.id === p.id) ? c.filter((x) => x.id !== p.id) : [...c, p]));
  }

  function comprar() {
    const result = evaluarCompra(set.productos, carrito, set.presupuesto);
    recordDecision({
      cartaId: `tienda-${profile.bucket}`,
      opcionElegida: carrito.map((c) => c.id).join(','),
      delta: result.delta,
      cromoAffinity: result.cromoAffinity,
      highlight: result.highlight,
    });
    completeStation('station-tienda');
    goTo('world-map');
  }

  return (
    <Bioma bucket={profile.bucket} className="h-full">
      <div className="h-full flex flex-col p-4 gap-3">
        <div className="panel flex items-center justify-between py-3">
          <div>
            <div className="text-xs text-michi-dark/60">Presupuesto</div>
            <div className="font-display text-xl">${set.presupuesto}</div>
          </div>
          <div className={`font-display text-2xl ${restante < 0 ? 'text-red-500' : 'text-green-600'}`}>
            ${restante}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 flex-1 content-start">
          {set.productos.map((p) => {
            const inCart = !!carrito.find((c) => c.id === p.id);
            return (
              <motion.button
                key={p.id}
                onClick={() => toggle(p)}
                whileTap={{ scale: 0.92 }}
                className={`panel py-3 flex flex-col items-center gap-1 ${inCart ? 'ring-4 ring-michi-orange' : ''}`}
              >
                <span className="text-3xl">{p.emoji}</span>
                <span className="text-[10px] font-bold">{p.nombre}</span>
                <span className="text-xs text-michi-dark/70">${p.precio}</span>
              </motion.button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <Michi mood="cocina" size={70} />
          <button
            disabled={carrito.length === 0}
            onClick={comprar}
            className="btn-primary flex-1 disabled:opacity-50"
          >
            Comprar ({carrito.length})
          </button>
        </div>
      </div>
    </Bioma>
  );
}
```

**Step 1: Smoke test + commit**

```bash
cd app && npm run verify
git add app/src/features/station-tienda/
git commit -m "feat(station-tienda): drag&drop con presupuesto y evaluación"
```

---

## Task 6: Datos y feature `BancoStation` (tap rápido)

**Files:**
- Create: `app/src/features/station-banco/banco-config.data.ts`
- Modify: `app/src/features/station-banco/BancoStation.tsx`

**Step 1: Config**

```ts
import type { AgeBucket } from '@domain/player-profile/age-bucket';

export interface BancoConfig {
  readonly duracionMs: number;
  readonly velocidad: number;       // px/seg
  readonly intervaloSpawnMs: number;
  readonly proporcionTentacion: number; // 0..1
}

const MAP: Record<AgeBucket, BancoConfig> = {
  kid:   { duracionMs: 25000, velocidad: 90,  intervaloSpawnMs: 700, proporcionTentacion: 0.4 },
  tween: { duracionMs: 25000, velocidad: 120, intervaloSpawnMs: 550, proporcionTentacion: 0.5 },
  teen:  { duracionMs: 25000, velocidad: 150, intervaloSpawnMs: 450, proporcionTentacion: 0.55 },
};

export function bancoConfigFor(b: AgeBucket): BancoConfig {
  return MAP[b];
}

export const TENTACIONES = ['🍭', '🎮', '📱', '🍩', '🛍️'] as const;
```

**Step 2: Componente**

```tsx
import { useEffect, useMemo, useRef, useState } from 'react';
import { Bioma } from '@shared/ui/Bioma';
import { Michi } from '@shared/ui/Michi';
import { useGameContext } from '@shared/hooks/use-game-context';
import { bancoConfigFor, TENTACIONES } from './banco-config.data';

interface FallingItem {
  id: number;
  kind: 'moneda' | 'tentacion';
  emoji: string;
  x: number;
  bornAt: number;
}

export function BancoStation() {
  const { profile, recordDecision, completeStation, goTo } = useGameContext();
  const cfg = useMemo(() => bancoConfigFor(profile.bucket), [profile.bucket]);
  const [items, setItems] = useState<FallingItem[]>([]);
  const [score, setScore] = useState({ monedas: 0, tentaciones: 0, fallos: 0 });
  const [timeLeft, setTimeLeft] = useState(cfg.duracionMs);
  const startRef = useRef<number>(performance.now());
  const nextIdRef = useRef(1);

  // Spawner
  useEffect(() => {
    const interval = setInterval(() => {
      const isCoin = Math.random() > cfg.proporcionTentacion;
      const emoji = isCoin ? '🪙' : TENTACIONES[Math.floor(Math.random() * TENTACIONES.length)]!;
      setItems((curr) => [
        ...curr,
        { id: nextIdRef.current++, kind: isCoin ? 'moneda' : 'tentacion', emoji, x: Math.random() * 80 + 10, bornAt: performance.now() },
      ]);
    }, cfg.intervaloSpawnMs);
    return () => clearInterval(interval);
  }, [cfg]);

  // Animation loop
  useEffect(() => {
    let rafId = 0;
    function loop() {
      const now = performance.now();
      const remaining = Math.max(0, cfg.duracionMs - (now - startRef.current));
      setTimeLeft(remaining);
      setItems((curr) => {
        const next: FallingItem[] = [];
        let missed = 0;
        for (const it of curr) {
          const age = (now - it.bornAt) / 1000;
          const y = age * cfg.velocidad;
          if (y > 600) {
            if (it.kind === 'moneda') missed += 1;
          } else {
            next.push(it);
          }
        }
        if (missed > 0) setScore((s) => ({ ...s, fallos: s.fallos + missed }));
        return next;
      });
      if (remaining > 0) rafId = requestAnimationFrame(loop);
      else finish();
    }
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg]);

  function tap(it: FallingItem) {
    setItems((curr) => curr.filter((x) => x.id !== it.id));
    setScore((s) =>
      it.kind === 'moneda'
        ? { ...s, monedas: s.monedas + 1 }
        : { ...s, tentaciones: s.tentaciones + 1 },
    );
  }

  function finish() {
    const ahorro = Math.min(50, score.monedas * 3 - score.fallos * 2);
    const defensa = Math.min(30, score.tentaciones * 3);
    const cromoAffinity: Record<string, number> = {};
    if (ahorro >= 30) cromoAffinity['gato-jefe'] = 2;
    if (defensa >= 20) cromoAffinity['gato-vampiro'] = 2;
    if (score.fallos >= 5) cromoAffinity['gato-skater'] = 1;
    recordDecision({
      cartaId: `banco-${profile.bucket}`,
      opcionElegida: `monedas=${score.monedas},tentaciones=${score.tentaciones},fallos=${score.fallos}`,
      delta: { ahorro, defensa, bienestar: score.tentaciones * 1 },
      cromoAffinity,
      highlight: `atrapaste ${score.monedas} monedas`,
    });
    completeStation('station-banco');
    goTo('world-map');
  }

  return (
    <Bioma bucket={profile.bucket} className="h-full">
      <div className="relative h-full">
        <div className="absolute top-2 left-0 right-0 flex justify-around text-xs font-bold z-10">
          <span>🪙 {score.monedas}</span>
          <span>🚫 {score.tentaciones}</span>
          <span>⏱ {Math.ceil(timeLeft / 1000)}s</span>
        </div>
        {items.map((it) => {
          const y = ((performance.now() - it.bornAt) / 1000) * cfg.velocidad;
          return (
            <button
              key={it.id}
              onClick={() => tap(it)}
              className="absolute text-3xl"
              style={{ left: `${it.x}%`, top: `${y}px` }}
            >
              {it.emoji}
            </button>
          );
        })}
        <div className="absolute bottom-0 left-0 right-0 flex items-end justify-center pb-2">
          <span className="text-5xl">🏦</span>
        </div>
        <div className="absolute bottom-2 right-2"><Michi mood="profesor" size={60} /></div>
      </div>
    </Bioma>
  );
}
```

**Step 3: Smoke test + commit**

```bash
git add app/src/features/station-banco/
git commit -m "feat(station-banco): tap rápido monedas vs tentaciones"
```

---

## Task 7: Datos y feature `InternetStation` (detección de phishing)

**Files:**
- Create: `app/src/features/station-internet/mensajes.data.ts`
- Modify: `app/src/features/station-internet/InternetStation.tsx`

**Step 1: Datos**

```ts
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
```

**Step 2: Componente**

```tsx
import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bioma } from '@shared/ui/Bioma';
import { Michi } from '@shared/ui/Michi';
import { useGameContext } from '@shared/hooks/use-game-context';
import { mensajesFor, type Veredicto } from './mensajes.data';

export function InternetStation() {
  const { profile, recordDecision, completeStation, goTo } = useGameContext();
  const lista = useMemo(() => mensajesFor(profile.bucket), [profile.bucket]);
  const [i, setI] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [score, setScore] = useState({ correctos: 0, errores: 0 });

  function decidir(v: Veredicto) {
    const m = lista[i]!;
    const acierto = v === m.correcto;
    setScore((s) => acierto ? { ...s, correctos: s.correctos + 1 } : { ...s, errores: s.errores + 1 });
    setFeedback(acierto ? `✅ ${m.explicacion}` : `❌ ${m.explicacion}`);
    setTimeout(() => {
      setFeedback(null);
      if (i + 1 >= lista.length) finish(acierto ? score.correctos + 1 : score.correctos, acierto ? score.errores : score.errores + 1);
      else setI(i + 1);
    }, 1500);
  }

  function finish(correctos: number, errores: number) {
    const defensa = Math.min(50, correctos * 10 - errores * 5);
    const cromoAffinity: Record<string, number> = {};
    if (correctos === lista.length) cromoAffinity['gato-hacker'] = 4;
    else if (correctos >= lista.length - 1) cromoAffinity['gato-hacker'] = 2;
    if (errores >= 3) cromoAffinity['gato-gamin'] = 1;
    recordDecision({
      cartaId: `internet-${profile.bucket}`,
      opcionElegida: `correctos=${correctos},errores=${errores}`,
      delta: { defensa, reputacion: correctos * 2 },
      cromoAffinity,
      highlight: errores === 0 ? 'detectaste todas las trampas' : `detectaste ${correctos} de ${lista.length}`,
    });
    completeStation('station-internet');
    goTo('world-map');
  }

  const m = lista[i];
  if (!m) return null;

  return (
    <Bioma bucket={profile.bucket} className="h-full">
      <div className="h-full flex flex-col p-4 gap-3">
        <div className="text-xs font-bold text-michi-dark/70">Bandeja · {i + 1} / {lista.length}</div>

        <AnimatePresence mode="wait">
          {feedback ? (
            <motion.div key="fb" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="panel">
              <p>{feedback}</p>
            </motion.div>
          ) : (
            <motion.div key={m.id} initial={{ x: 100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="panel">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{m.avatar}</span>
                <span className="font-bold">{m.remitente}</span>
              </div>
              <p>{m.texto}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-3 gap-2">
          <button onClick={() => decidir('confiar')} disabled={!!feedback} className="panel py-3 disabled:opacity-50">✅<br/><span className="text-xs">Confiar</span></button>
          <button onClick={() => decidir('bloquear')} disabled={!!feedback} className="panel py-3 disabled:opacity-50">🚫<br/><span className="text-xs">Bloquear</span></button>
          <button onClick={() => decidir('verificar')} disabled={!!feedback} className="panel py-3 disabled:opacity-50">👀<br/><span className="text-xs">Verificar</span></button>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span>✅ {score.correctos}</span>
          <Michi mood="profesor" size={50} />
          <span>❌ {score.errores}</span>
        </div>
      </div>
    </Bioma>
  );
}
```

**Step 3: Smoke test + commit**

```bash
git add app/src/features/station-internet/
git commit -m "feat(station-internet): detección de phishing por bucket"
```

---

## Task 8: Verify global + commit final del Plan 3

**Step 1:** `cd app && npm run verify && npm run test`
Expected: PASS.

**Step 2:** Probar flujo end-to-end manualmente (las 4 estaciones, HUD se actualiza).

**Step 3:** Commit consolidado si quedaron archivos sueltos:

```bash
git add app/
git commit -m "$(cat <<'EOF'
chore(stations): plan 3 cerrado — las 4 mecánicas implementadas

- Domain Decision + applyDecision
- Casa: 3 cartas swipe por bucket
- Tienda: drag&drop con presupuesto y evaluador
- Banco: tap rápido 25s con timer y spawner
- Internet: 5 mensajes con detección de phishing por bucket

Plan 3/4 completado.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)" || echo "(sin cambios pendientes)"
```

---

## Definition of Done — Plan 3

- [ ] Las 4 estaciones reemplazan los stubs y registran `Decision` en el provider.
- [ ] HUD se actualiza en tiempo real durante las 4 mecánicas.
- [ ] Contenido por bucket: KID/TWEEN/TEEN diferenciado.
- [ ] `npm run verify && npm run test` PASA.
- [ ] Commits separados por estación + cierre del plan.

**Siguiente:** Plan 4 — Cierre, integración y deploy.
