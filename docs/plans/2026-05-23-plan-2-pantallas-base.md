# Plan 2 — Pantallas Base y Flujo Principal

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Tener la app navegando entre las 5 pantallas no-estación del juego (GeneratingScreen → WorldMap → [placeholder estación] → EnvelopeReveal → CromoCard) con `PlayerProfile` leído del compañero, `MetricsHUD` persistente y el sprite de Michi reaccionando.

**Architecture:** State machine de pantallas en `app/GameProvider.tsx` con un Context (no React Router). El dominio (`PlayerProfile`, `AgeBucket`, `Score`) está en `src/domain/`, totalmente puro y testeable sin React. Las features son carpetas autocontenidas con su componente raíz + assets/data si aplica.

**Tech Stack:** React 19, Framer Motion 12 (transiciones), TailwindCSS, html2canvas (no se usa en este plan).

**Branch:** `develop`. Cada task termina con commit.

**Prerrequisito:** Plan 1 completado.

**Referencia visual:** `docs/vida-express-standalone.html` (exportado de Claude Design). Abrirlo en navegador antes de cada componente para replicar paleta, espaciados, tipografía y microinteracciones. NO copiar HTML/CSS literal — el standalone usa un bundler propio. Extraer tokens visuales (colores, radius, sombras) y traducirlos a Tailwind utility classes.

---

## Task 1: Domain — `PlayerProfile` y `AgeBucket`

**Files:**
- Create: `app/src/domain/player-profile/player-profile.ts`
- Create: `app/src/domain/player-profile/age-bucket.ts`
- Create: `app/src/domain/player-profile/age-bucket.test.ts`

**Step 1: Escribir test de `getAgeBucket` (falla)**

`age-bucket.test.ts`:
```ts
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
```

**Step 2: Instalar Vitest**

Run: `cd app && npm install -D vitest @vitest/ui`

Editar `package.json` → `"scripts"`:
```json
"test": "vitest run",
"test:watch": "vitest"
```

**Step 3: Correr test (debe fallar)**

Run: `cd app && npm run test`
Expected: FAIL — `getAgeBucket is not defined`.

**Step 4: Implementar `age-bucket.ts`**

```ts
export type AgeBucket = 'kid' | 'tween' | 'teen';

export function getAgeBucket(age: number): AgeBucket {
  if (age >= 8 && age <= 10) return 'kid';
  if (age >= 11 && age <= 14) return 'tween';
  if (age >= 15 && age <= 18) return 'teen';
  throw new Error(`Edad fuera de rango soportado (8-18): ${age}`);
}
```

**Step 5: Correr test de nuevo (pasa)**

Run: `cd app && npm run test`
Expected: PASS.

**Step 6: Definir `player-profile.ts`**

```ts
import type { AgeBucket } from './age-bucket';

export type Genero = 'M' | 'F' | 'O';

export interface PlayerProfile {
  readonly nombre: string;
  readonly edad: number;
  readonly genero: Genero;
}

export interface ResolvedProfile extends PlayerProfile {
  readonly bucket: AgeBucket;
}

export function isValidProfile(value: unknown): value is PlayerProfile {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.nombre === 'string' &&
    v.nombre.trim().length > 0 &&
    typeof v.edad === 'number' &&
    v.edad >= 8 &&
    v.edad <= 18 &&
    (v.genero === 'M' || v.genero === 'F' || v.genero === 'O')
  );
}
```

**Step 7: Commit**

```bash
git add app/src/domain/player-profile/ app/package.json app/package-lock.json
git commit -m "feat(domain): PlayerProfile y AgeBucket con tests"
```

---

## Task 2: `usePlayerProfile` hook (lee del compañero o usa mock)

**Files:**
- Create: `app/src/features/onboarding-bridge/use-player-profile.ts`
- Create: `app/src/features/onboarding-bridge/use-player-profile.test.ts`

**Step 1: Test del hook**

```ts
import { describe, it, expect, beforeEach } from 'vitest';
import { readProfileFromStorage } from './use-player-profile';

describe('readProfileFromStorage', () => {
  beforeEach(() => localStorage.clear());

  it('devuelve null si no hay nada en storage', () => {
    expect(readProfileFromStorage()).toBeNull();
  });

  it('devuelve el profile si está bien formado', () => {
    localStorage.setItem(
      'michimoney:profile',
      JSON.stringify({ nombre: 'Paul', edad: 12, genero: 'M' }),
    );
    expect(readProfileFromStorage()).toEqual({
      nombre: 'Paul',
      edad: 12,
      genero: 'M',
    });
  });

  it('devuelve null si el profile es inválido', () => {
    localStorage.setItem('michimoney:profile', JSON.stringify({ nombre: '', edad: 5 }));
    expect(readProfileFromStorage()).toBeNull();
  });
});
```

Configurar Vitest con jsdom para que `localStorage` exista:

Crear `app/vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@domain': path.resolve(__dirname, 'src/domain'),
      '@features': path.resolve(__dirname, 'src/features'),
      '@shared': path.resolve(__dirname, 'src/shared'),
      '@app': path.resolve(__dirname, 'src/app'),
    },
  },
  test: { environment: 'jsdom' },
});
```

Run: `cd app && npm install -D jsdom @testing-library/react @testing-library/jest-dom`

**Step 2: Implementar el hook + reader puro**

```ts
import { useEffect, useState } from 'react';
import { isValidProfile, type PlayerProfile, type ResolvedProfile } from '@domain/player-profile/player-profile';
import { getAgeBucket } from '@domain/player-profile/age-bucket';

const STORAGE_KEY = 'michimoney:profile';
const MOCK_PROFILE: PlayerProfile = { nombre: 'Paul', edad: 12, genero: 'M' };

export function readProfileFromStorage(): PlayerProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isValidProfile(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function readProfileFromUrl(): PlayerProfile | null {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('profile');
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(decodeURIComponent(raw));
    return isValidProfile(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function usePlayerProfile(): ResolvedProfile {
  const [profile] = useState<PlayerProfile>(() => {
    return readProfileFromUrl() ?? readProfileFromStorage() ?? MOCK_PROFILE;
  });

  useEffect(() => {
    // Por si el compañero escribe DESPUÉS de mount, escuchamos un evento custom
    function onUpdate(): void {
      window.location.reload();
    }
    window.addEventListener('michimoney:profile-updated', onUpdate);
    return () => window.removeEventListener('michimoney:profile-updated', onUpdate);
  }, []);

  return { ...profile, bucket: getAgeBucket(profile.edad) };
}
```

**Step 3: Correr tests**

Run: `cd app && npm run test`
Expected: PASS todos.

**Step 4: Commit**

```bash
git add app/src/features/onboarding-bridge/ app/vitest.config.ts app/package.json app/package-lock.json
git commit -m "feat(onboarding-bridge): hook usePlayerProfile con fallback mock"
```

---

## Task 3: Domain — `Score` y `ScreenName`

**Files:**
- Create: `app/src/domain/game-state/score.ts`
- Create: `app/src/domain/game-state/score.test.ts`
- Create: `app/src/domain/game-state/screen.ts`

**Step 1: Test de `Score`**

```ts
import { describe, it, expect } from 'vitest';
import { createInitialScore, applyDelta, clampScore } from './score';

describe('Score', () => {
  it('crea un score inicial en cero', () => {
    expect(createInitialScore()).toEqual({
      ahorro: 0, bienestar: 0, reputacion: 0, defensa: 0,
    });
  });

  it('suma deltas correctamente', () => {
    const s = createInitialScore();
    const next = applyDelta(s, { ahorro: 10, bienestar: -5 });
    expect(next).toEqual({ ahorro: 10, bienestar: -5, reputacion: 0, defensa: 0 });
  });

  it('clampea entre -100 y 100', () => {
    expect(clampScore({ ahorro: 150, bienestar: -200, reputacion: 0, defensa: 50 }))
      .toEqual({ ahorro: 100, bienestar: -100, reputacion: 0, defensa: 50 });
  });
});
```

**Step 2: Implementar `score.ts`**

```ts
export interface Score {
  readonly ahorro: number;
  readonly bienestar: number;
  readonly reputacion: number;
  readonly defensa: number;
}

export type ScoreDelta = Partial<Score>;

export function createInitialScore(): Score {
  return { ahorro: 0, bienestar: 0, reputacion: 0, defensa: 0 };
}

export function applyDelta(score: Score, delta: ScoreDelta): Score {
  return {
    ahorro: score.ahorro + (delta.ahorro ?? 0),
    bienestar: score.bienestar + (delta.bienestar ?? 0),
    reputacion: score.reputacion + (delta.reputacion ?? 0),
    defensa: score.defensa + (delta.defensa ?? 0),
  };
}

export function clampScore(score: Score): Score {
  const c = (v: number): number => Math.max(-100, Math.min(100, v));
  return {
    ahorro: c(score.ahorro),
    bienestar: c(score.bienestar),
    reputacion: c(score.reputacion),
    defensa: c(score.defensa),
  };
}
```

**Step 3: Definir `screen.ts`**

```ts
export type ScreenName =
  | 'generating'
  | 'world-map'
  | 'station-casa'
  | 'station-tienda'
  | 'station-banco'
  | 'station-internet'
  | 'envelope-reveal'
  | 'cromo-card';

export type StationName = Extract<ScreenName, `station-${string}`>;

export const STATIONS: readonly StationName[] = [
  'station-casa',
  'station-tienda',
  'station-banco',
  'station-internet',
] as const;
```

**Step 4: Tests verdes + commit**

Run: `npm run test` → PASS.
```bash
git add app/src/domain/game-state/
git commit -m "feat(domain): Score y ScreenName"
```

---

## Task 4: `GameProvider` y state machine de pantallas

**Files:**
- Create: `app/src/app/GameProvider.tsx`
- Create: `app/src/shared/hooks/use-game-context.ts`

**Step 1: Implementar provider**

```tsx
import { createContext, useCallback, useMemo, useReducer, type ReactNode } from 'react';
import { applyDelta, clampScore, createInitialScore, type Score, type ScoreDelta } from '@domain/game-state/score';
import { STATIONS, type ScreenName, type StationName } from '@domain/game-state/screen';
import { usePlayerProfile } from '@features/onboarding-bridge/use-player-profile';
import type { ResolvedProfile } from '@domain/player-profile/player-profile';

interface GameState {
  screen: ScreenName;
  score: Score;
  completedStations: ReadonlySet<StationName>;
}

type GameAction =
  | { type: 'go-to'; screen: ScreenName }
  | { type: 'apply-delta'; delta: ScoreDelta }
  | { type: 'complete-station'; station: StationName };

function reducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'go-to':
      return { ...state, screen: action.screen };
    case 'apply-delta':
      return { ...state, score: clampScore(applyDelta(state.score, action.delta)) };
    case 'complete-station': {
      const next = new Set(state.completedStations);
      next.add(action.station);
      return { ...state, completedStations: next };
    }
  }
}

interface GameContextValue {
  state: GameState;
  profile: ResolvedProfile;
  goTo: (screen: ScreenName) => void;
  applyDelta: (delta: ScoreDelta) => void;
  completeStation: (station: StationName) => void;
  nextStation: () => StationName | null;
}

export const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const profile = usePlayerProfile();
  const [state, dispatch] = useReducer(reducer, {
    screen: 'generating',
    score: createInitialScore(),
    completedStations: new Set(),
  });

  const goTo = useCallback((screen: ScreenName) => dispatch({ type: 'go-to', screen }), []);
  const apply = useCallback((delta: ScoreDelta) => dispatch({ type: 'apply-delta', delta }), []);
  const complete = useCallback((station: StationName) => dispatch({ type: 'complete-station', station }), []);
  const nextStation = useCallback((): StationName | null => {
    return STATIONS.find((s) => !state.completedStations.has(s)) ?? null;
  }, [state.completedStations]);

  const value = useMemo(
    () => ({ state, profile, goTo, applyDelta: apply, completeStation: complete, nextStation }),
    [state, profile, goTo, apply, complete, nextStation],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}
```

**Step 2: Hook consumidor**

`src/shared/hooks/use-game-context.ts`:
```ts
import { useContext } from 'react';
import { GameContext } from '@app/GameProvider';

export function useGameContext() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGameContext debe usarse dentro de <GameProvider>');
  return ctx;
}
```

**Step 3: Commit**

```bash
git add app/src/app/GameProvider.tsx app/src/shared/hooks/
git commit -m "feat(app): GameProvider con state machine y Score"
```

---

## Task 5: Copiar assets de Michi Money a `public/assets/`

**Step 1: Crear carpetas y copiar archivos**

```bash
cd /Users/mac/Documents/hackathon/app
mkdir -p public/assets/{michi,biomas,cromos,logo}

ASSETS="../RECURSOS GRÁFICOS MICHI MONEY"

cp "$ASSETS/Gatos nuevos/Idle.png"                       public/assets/michi/idle.png
cp "$ASSETS/Gatos nuevos/Gato profesor.png"              public/assets/michi/profesor.png
cp "$ASSETS/Gatos nuevos/Gato Celebrando (salto).png"    public/assets/michi/celebra.png
cp "$ASSETS/Gatos nuevos/Gato Celebrando (de pie).png"   public/assets/michi/celebra-pie.png
cp "$ASSETS/Gatos nuevos/Gato desagrado.png"             public/assets/michi/desagrado.png
cp "$ASSETS/Gatos nuevos/Gato triste.png"                public/assets/michi/triste.png
cp "$ASSETS/Gatos nuevos/Gato cocinando.png"             public/assets/michi/cocina.png
cp "$ASSETS/Gatos nuevos/gato amor.png"                  public/assets/michi/amor.png

cp "$ASSETS/Biomas-web/Gato_ Bioma Nubes.png"            public/assets/biomas/kid.png
cp "$ASSETS/Biomas-web/Gato_Bioma Edificios.png"         public/assets/biomas/tween.png
cp "$ASSETS/Biomas-web/Gato_Bioma Espacial.png"          public/assets/biomas/teen.png

for n in 1 2 3 4 5 6 7 8 9 10; do
  for f in "$ASSETS/Cromos/"$n*.png; do
    cp "$f" "public/assets/cromos/cromo-$n.png"
  done
done
cp "$ASSETS/Cromos/Sobre epico.png"                      public/assets/sobre.png

cp "$ASSETS/Logo/logo vector mishimoney.png"             public/assets/logo/logo.png
cp "$ASSETS/Logo/isotipo.png"                            public/assets/logo/isotipo.png
```

**Step 2: Verificar**

Run: `find public/assets -type f | wc -l`
Expected: 22+ archivos.

**Step 3: Commit**

```bash
git add app/public/assets
git commit -m "chore(assets): copia de sprites, biomas, cromos y logo a public/"
```

---

## Task 6: Componente `Michi` (sprite reactivo)

**Files:**
- Create: `app/src/shared/ui/Michi.tsx`

**Step 1: Implementar**

```tsx
import { motion } from 'framer-motion';

export type MichiMood = 'idle' | 'profesor' | 'celebra' | 'celebra-pie' | 'desagrado' | 'triste' | 'cocina' | 'amor';

const SRC: Record<MichiMood, string> = {
  idle: '/assets/michi/idle.png',
  profesor: '/assets/michi/profesor.png',
  celebra: '/assets/michi/celebra.png',
  'celebra-pie': '/assets/michi/celebra-pie.png',
  desagrado: '/assets/michi/desagrado.png',
  triste: '/assets/michi/triste.png',
  cocina: '/assets/michi/cocina.png',
  amor: '/assets/michi/amor.png',
};

interface Props {
  mood?: MichiMood;
  size?: number;
  floating?: boolean;
  className?: string;
}

export function Michi({ mood = 'idle', size = 160, floating = false, className }: Props) {
  return (
    <motion.img
      key={mood}
      src={SRC[mood]}
      alt={`Michi ${mood}`}
      width={size}
      height={size}
      className={`select-none pointer-events-none ${floating ? 'animate-floaty' : ''} ${className ?? ''}`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25 }}
    />
  );
}
```

---

## Task 7: Componente `Bioma`

**Files:**
- Create: `app/src/shared/ui/Bioma.tsx`

**Step 1: Implementar**

```tsx
import type { AgeBucket } from '@domain/player-profile/age-bucket';

const SRC: Record<AgeBucket, string> = {
  kid: '/assets/biomas/kid.png',
  tween: '/assets/biomas/tween.png',
  teen: '/assets/biomas/teen.png',
};

interface Props {
  bucket: AgeBucket;
  children?: React.ReactNode;
  className?: string;
}

export function Bioma({ bucket, children, className }: Props) {
  return (
    <div className={`relative w-full h-full overflow-hidden ${className ?? ''}`}>
      <img
        src={SRC[bucket]}
        alt=""
        aria-hidden
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-michi-cream/10" />
      <div className="relative z-10 w-full h-full">{children}</div>
    </div>
  );
}
```

---

## Task 8: Feature `MetricsHUD`

**Files:**
- Create: `app/src/features/metrics-hud/MetricsHUD.tsx`

**Step 1: Implementar**

```tsx
import { motion } from 'framer-motion';
import { useGameContext } from '@shared/hooks/use-game-context';

const METRICS = [
  { key: 'ahorro', label: 'Ahorro', emoji: '💰', color: 'bg-michi-coin' },
  { key: 'bienestar', label: 'Bienestar', emoji: '😊', color: 'bg-michi-orange' },
  { key: 'reputacion', label: 'Reputación', emoji: '⭐', color: 'bg-michi-purple' },
  { key: 'defensa', label: 'Defensa', emoji: '🛡️', color: 'bg-michi-sky' },
] as const;

export function MetricsHUD() {
  const { state, profile } = useGameContext();
  const showDefensa = profile.bucket === 'teen' || state.score.defensa !== 0;

  return (
    <div className="px-4 pt-3 pb-2 bg-white/70 backdrop-blur-sm">
      <div className="text-xs font-bold text-michi-dark/70 mb-1">{profile.nombre}</div>
      <div className="flex flex-col gap-1.5">
        {METRICS.filter((m) => m.key !== 'defensa' || showDefensa).map((m) => {
          const value = state.score[m.key];
          const pct = Math.max(0, Math.min(100, 50 + value / 2));
          return (
            <div key={m.key} className="flex items-center gap-2 text-xs">
              <span className="w-4">{m.emoji}</span>
              <span className="w-20 text-michi-dark/80">{m.label}</span>
              <div className="flex-1 h-2 rounded-full bg-michi-cream overflow-hidden">
                <motion.div
                  className={`h-full ${m.color}`}
                  animate={{ width: `${pct}%` }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

---

## Task 9: Feature `GeneratingScreen`

**Files:**
- Create: `app/src/features/generating-screen/GeneratingScreen.tsx`

**Step 1: Implementar**

```tsx
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Michi } from '@shared/ui/Michi';
import { Bioma } from '@shared/ui/Bioma';
import { useGameContext } from '@shared/hooks/use-game-context';

const STEP_MS = 1200;

export function GeneratingScreen() {
  const { profile, goTo } = useGameContext();
  const messages = [
    'Analizando tu edad...',
    `Eligiendo dilemas para alguien de ${profile.edad} años...`,
    `Personalizando con tu nombre, ${profile.nombre}...`,
    '¡Listo! Tu aventura está hecha a tu medida.',
  ];
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (step >= messages.length) {
      const t = setTimeout(() => goTo('world-map'), 600);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStep(step + 1), STEP_MS);
    return () => clearTimeout(t);
  }, [step, goTo, messages.length]);

  const current = messages[Math.min(step, messages.length - 1)];

  return (
    <Bioma bucket={profile.bucket} className="h-full">
      <div className="h-full flex flex-col items-center justify-center text-center px-6 gap-6">
        <Michi mood="idle" size={180} floating />
        <AnimatePresence mode="wait">
          <motion.p
            key={step}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
            className="font-display text-xl text-michi-dark"
          >
            {current}
          </motion.p>
        </AnimatePresence>
        <div className="flex gap-1">
          {[0, 1, 2, 3].map((i) => (
            <motion.span
              key={i}
              className="w-2 h-2 rounded-full bg-michi-orange"
              animate={{ opacity: i <= step ? 1 : 0.3 }}
            />
          ))}
        </div>
      </div>
    </Bioma>
  );
}
```

---

## Task 10: Feature `WorldMap` con Michi caminando

**Files:**
- Create: `app/src/features/world-map/WorldMap.tsx`

**Step 1: Implementar**

```tsx
import { motion } from 'framer-motion';
import { Bioma } from '@shared/ui/Bioma';
import { Michi } from '@shared/ui/Michi';
import { useGameContext } from '@shared/hooks/use-game-context';
import { STATIONS, type StationName } from '@domain/game-state/screen';

const STATION_META: Record<StationName, { label: string; emoji: string; x: string; y: string }> = {
  'station-casa':     { label: 'Casa',     emoji: '🏠', x: '20%', y: '30%' },
  'station-tienda':   { label: 'Tienda',   emoji: '🛒', x: '70%', y: '30%' },
  'station-banco':    { label: 'Banco',    emoji: '🏦', x: '20%', y: '70%' },
  'station-internet': { label: 'Internet', emoji: '📱', x: '70%', y: '70%' },
};

export function WorldMap() {
  const { profile, state, goTo, nextStation } = useGameContext();
  const next = nextStation();

  return (
    <Bioma bucket={profile.bucket} className="h-full">
      <div className="relative h-full">
        {STATIONS.map((s) => {
          const meta = STATION_META[s];
          const done = state.completedStations.has(s);
          const isNext = s === next;
          return (
            <motion.button
              key={s}
              onClick={() => isNext && goTo(s)}
              disabled={!isNext}
              className={`absolute -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-white/90 shadow-lg
                flex flex-col items-center justify-center text-xs font-bold
                ${done ? 'opacity-50 grayscale' : ''}
                ${isNext ? 'ring-4 ring-michi-orange animate-sparkle' : ''}`}
              style={{ left: meta.x, top: meta.y }}
              whileTap={{ scale: 0.92 }}
            >
              <span className="text-2xl">{meta.emoji}</span>
              <span className="text-[10px]">{meta.label}</span>
              {done && <span className="absolute -top-1 -right-1 text-lg">✅</span>}
            </motion.button>
          );
        })}

        {next && (
          <motion.div
            key={next}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            initial={{ left: '50%', top: '50%' }}
            animate={{ left: STATION_META[next].x, top: `calc(${STATION_META[next].y} - 60px)` }}
            transition={{ duration: 1.2, ease: 'easeInOut' }}
          >
            <Michi mood="profesor" size={90} />
          </motion.div>
        )}

        {!next && (
          <div className="absolute bottom-8 left-0 right-0 text-center">
            <button onClick={() => goTo('envelope-reveal')} className="btn-primary">
              ¡Abrir tu sobre!
            </button>
          </div>
        )}
      </div>
    </Bioma>
  );
}
```

---

## Task 11: Stubs de las 4 estaciones (avanzan al world-map)

**Files:**
- Create: `app/src/features/station-casa/CasaStation.tsx`
- Create: `app/src/features/station-tienda/TiendaStation.tsx`
- Create: `app/src/features/station-banco/BancoStation.tsx`
- Create: `app/src/features/station-internet/InternetStation.tsx`

**Step 1: Crear 4 stubs idénticos**

Cada uno con este patrón (variar nombre y emoji):

```tsx
import { useGameContext } from '@shared/hooks/use-game-context';

export function CasaStation() {
  const { goTo, completeStation, applyDelta } = useGameContext();
  return (
    <div className="h-full flex flex-col items-center justify-center gap-6 p-6">
      <h2 className="font-display text-3xl">🏠 Casa</h2>
      <p className="text-michi-dark/70">Stub — el plan 3 implementa la mecánica.</p>
      <button
        className="btn-primary"
        onClick={() => {
          applyDelta({ ahorro: 10, bienestar: 5 });
          completeStation('station-casa');
          goTo('world-map');
        }}
      >
        Terminar y volver al mapa
      </button>
    </div>
  );
}
```

**Step 2: Repetir para Tienda, Banco, Internet** (cambiar emoji, label y la llamada a `completeStation`).

---

## Task 12: Stubs de cierre

**Files:**
- Create: `app/src/features/envelope-reveal/EnvelopeReveal.tsx`
- Create: `app/src/features/cromo-card/CromoCard.tsx`

**Step 1: EnvelopeReveal stub**

```tsx
import { useGameContext } from '@shared/hooks/use-game-context';

export function EnvelopeReveal() {
  const { goTo } = useGameContext();
  return (
    <div className="h-full flex flex-col items-center justify-center gap-6">
      <img src="/assets/sobre.png" alt="Sobre épico" className="w-48 animate-floaty" />
      <button className="btn-primary" onClick={() => goTo('cromo-card')}>
        Abrir sobre
      </button>
    </div>
  );
}
```

**Step 2: CromoCard stub**

```tsx
export function CromoCard() {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-4 p-6 text-center">
      <h2 className="font-display text-2xl">¡Tu cromo!</h2>
      <img src="/assets/cromos/cromo-1.png" alt="Cromo" className="w-56" />
      <p className="text-sm text-michi-dark/70">El plan 4 implementa el cierre completo.</p>
    </div>
  );
}
```

---

## Task 13: `App.tsx` orquesta las pantallas

**Files:**
- Modify: `app/src/app/App.tsx`

```tsx
import { AnimatePresence, motion } from 'framer-motion';
import { GameProvider } from './GameProvider';
import { useGameContext } from '@shared/hooks/use-game-context';
import { MetricsHUD } from '@features/metrics-hud/MetricsHUD';
import { GeneratingScreen } from '@features/generating-screen/GeneratingScreen';
import { WorldMap } from '@features/world-map/WorldMap';
import { CasaStation } from '@features/station-casa/CasaStation';
import { TiendaStation } from '@features/station-tienda/TiendaStation';
import { BancoStation } from '@features/station-banco/BancoStation';
import { InternetStation } from '@features/station-internet/InternetStation';
import { EnvelopeReveal } from '@features/envelope-reveal/EnvelopeReveal';
import { CromoCard } from '@features/cromo-card/CromoCard';
import type { ScreenName } from '@domain/game-state/screen';

const SCREENS: Record<ScreenName, () => JSX.Element> = {
  generating: GeneratingScreen,
  'world-map': WorldMap,
  'station-casa': CasaStation,
  'station-tienda': TiendaStation,
  'station-banco': BancoStation,
  'station-internet': InternetStation,
  'envelope-reveal': EnvelopeReveal,
  'cromo-card': CromoCard,
};

const SHOW_HUD: Partial<Record<ScreenName, boolean>> = {
  'world-map': true,
  'station-casa': true,
  'station-tienda': true,
  'station-banco': true,
  'station-internet': true,
};

function Shell() {
  const { state } = useGameContext();
  const Screen = SCREENS[state.screen];
  const showHud = SHOW_HUD[state.screen] ?? false;

  return (
    <div className="h-screen flex flex-col">
      {showHud && <MetricsHUD />}
      <div className="flex-1 relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={state.screen}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0"
          >
            <Screen />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <GameProvider>
      <Shell />
    </GameProvider>
  );
}
```

---

## Task 14: Probar el flujo manualmente

**Step 1:** `cd app && npm run dev`

**Step 2:** Abrir `http://localhost:5173`. Esperar 5 s — debe pasar de Generating a WorldMap.

**Step 3:** Tap en Casa → ver stub → "Terminar y volver al mapa" → la estación queda con ✅.

**Step 4:** Completar las 4 estaciones → aparece botón "¡Abrir tu sobre!" → EnvelopeReveal → CromoCard.

**Step 5:** Probar con perfil real:
```js
// en consola del navegador:
localStorage.setItem('michimoney:profile', JSON.stringify({ nombre: 'Ana', edad: 9, genero: 'F' }));
location.reload();
```
Esperado: el bioma cambia a "kid" (nubes), HUD muestra "Ana".

---

## Task 15: Verify + commit final del Plan 2

**Step 1:** `cd app && npm run verify`
Expected: PASS.

**Step 2:** `cd app && npm run test`
Expected: PASS.

**Step 3:** Commit

```bash
git add app/
git commit -m "$(cat <<'EOF'
feat(flow): pantallas base con state machine, HUD y navegación

- Domain: PlayerProfile, AgeBucket, Score, ScreenName con tests
- GameProvider con reducer + Context
- usePlayerProfile (localStorage > URL > mock)
- Michi y Bioma como UI shared
- MetricsHUD persistente con animaciones
- GeneratingScreen con mensajes rotativos
- WorldMap con Michi caminando hacia la siguiente estación
- Stubs de las 4 estaciones + cierre (avanzan el flujo)

Plan 2/4 completado.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Definition of Done — Plan 2

- [ ] `usePlayerProfile` lee localStorage / URL / mock con tests verdes.
- [ ] `GameProvider` orquesta state machine + Score.
- [ ] `MetricsHUD` se actualiza al disparar `applyDelta`.
- [ ] `GeneratingScreen` rota 4 mensajes y avanza solo.
- [ ] `WorldMap` muestra 4 estaciones, Michi camina, anillo en la siguiente.
- [ ] Stubs de estaciones y cierre conectan el flujo end-to-end.
- [ ] `npm run verify && npm run test` PASA.
- [ ] Commit `feat(flow): ...` en `develop`.

**Siguiente:** Plan 3 — Las 4 estaciones de juego.
