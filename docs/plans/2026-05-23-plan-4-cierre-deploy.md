# Plan 4 — Cierre, Integración y Deploy

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Cerrar el ciclo del juego con sobre épico → revelado del cromo → tarjeta compartible (PNG vía html2canvas). Documentar el contrato final con el compañero y desplegar a Vercel listo para demo escolar.

**Architecture:** El cromo ganador se calcula con un use case puro `pickCromo(decisions, profile)` en el dominio. La frase final de Michi se compone con plantilla + `{nombre}` + el `highlight` de la decisión más representativa. La compartibilidad se hace cliente-only con html2canvas — sin backend.

**Tech Stack:** html2canvas, Framer Motion, Vercel.

**Branch:** `develop`. Al final, merge a `main` y tag `v1.0.0-mvp`.

**Prerrequisito:** Planes 1, 2 y 3 completados.

---

## Task 1: Domain — definición de los 10 cromos

**Files:**
- Create: `app/src/domain/cromo/cromo.ts`

```ts
export type CromoId =
  | 'gato-gamer'
  | 'gato-mago'
  | 'gato-kaiju'
  | 'gato-gamin'
  | 'gato-vampiro'
  | 'gato-hacker'
  | 'gato-cyborg'
  | 'gato-skater'
  | 'gato-artista'
  | 'gato-jefe';

export interface Cromo {
  readonly id: CromoId;
  readonly nombre: string;
  readonly etiqueta: string;        // "Ahorrador estratégico"
  readonly imagen: string;          // /assets/cromos/cromo-N.png
  readonly fraseTemplate: string;   // contiene {nombre} y {highlight}
}

export const CROMOS: Readonly<Record<CromoId, Cromo>> = {
  'gato-gamer':   { id: 'gato-gamer',   nombre: 'Gato Gamer',    etiqueta: 'Disfrutón consciente', imagen: '/assets/cromos/cromo-1.png',  fraseTemplate: '{nombre}, sabes disfrutar sin perder el control — eres un Gato Gamer 🎮.' },
  'gato-mago':    { id: 'gato-mago',    nombre: 'Gato Mago',     etiqueta: 'Inversor curioso',    imagen: '/assets/cromos/cromo-2.png',  fraseTemplate: '{nombre}, cuando {highlight}, mostraste el instinto del Gato Mago 🔮.' },
  'gato-kaiju':   { id: 'gato-kaiju',   nombre: 'Gato Kaiju',    etiqueta: 'Disruptor potente',   imagen: '/assets/cromos/cromo-3.png',  fraseTemplate: '{nombre}, eres audaz como un Gato Kaiju 🦖 — {highlight}.' },
  'gato-gamin':   { id: 'gato-gamin',   nombre: 'Gato Gamin',    etiqueta: 'Aprendiz curioso',    imagen: '/assets/cromos/cromo-4.png',  fraseTemplate: '{nombre}, estás aprendiendo — eres un Gato Gamin 👶 que crece rápido.' },
  'gato-vampiro': { id: 'gato-vampiro', nombre: 'Gato Vampiro',  etiqueta: 'Acumulador nocturno', imagen: '/assets/cromos/cromo-5.png',  fraseTemplate: '{nombre}, guardas cada moneda como un Gato Vampiro 🧛.' },
  'gato-hacker':  { id: 'gato-hacker',  nombre: 'Gato Hacker',   etiqueta: 'Detector de fraudes', imagen: '/assets/cromos/cromo-6.png',  fraseTemplate: '{nombre}, cuando {highlight}, mostraste el instinto del Gato Hacker 💻.' },
  'gato-cyborg':  { id: 'gato-cyborg',  nombre: 'Gato Cyborg',   etiqueta: 'Tecnofinanciero',     imagen: '/assets/cromos/cromo-7.png',  fraseTemplate: '{nombre}, dominas la tecnología y el dinero como un Gato Cyborg 🤖.' },
  'gato-skater':  { id: 'gato-skater',  nombre: 'Gato Skater',   etiqueta: 'Aventurero libre',    imagen: '/assets/cromos/cromo-8.png',  fraseTemplate: '{nombre}, vives la vida sin miedo — eres un Gato Skater 🛹.' },
  'gato-artista': { id: 'gato-artista', nombre: 'Gato Artista',  etiqueta: 'Soñador visionario',  imagen: '/assets/cromos/cromo-9.png',  fraseTemplate: '{nombre}, ves oportunidades donde otros no — eres un Gato Artista 🎨.' },
  'gato-jefe':    { id: 'gato-jefe',    nombre: 'Gato Jefe',     etiqueta: 'Ahorrador estratégico', imagen: '/assets/cromos/cromo-10.png', fraseTemplate: '{nombre}, cuando {highlight}, mostraste el instinto del Gato Jefe 💎.' },
} as const;
```

---

## Task 2: Domain — use case `pickCromo` (TDD)

**Files:**
- Create: `app/src/domain/cromo/pick-cromo.ts`
- Create: `app/src/domain/cromo/pick-cromo.test.ts`

**Step 1: Test**

```ts
import { describe, it, expect } from 'vitest';
import { pickCromo } from './pick-cromo';
import type { Decision } from '@domain/game-state/decision';

const profile = { nombre: 'Paul', edad: 12, genero: 'M', bucket: 'tween' } as const;

describe('pickCromo', () => {
  it('elige el cromo con mayor afinidad acumulada', () => {
    const decisions: Decision[] = [
      { cartaId: 'a', opcionElegida: 'si', delta: {}, cromoAffinity: { 'gato-jefe': 3 } },
      { cartaId: 'b', opcionElegida: 'no', delta: {}, cromoAffinity: { 'gato-jefe': 1, 'gato-hacker': 2 } },
    ];
    expect(pickCromo(decisions, profile).id).toBe('gato-jefe');
  });

  it('usa Gato Gamin como default cuando no hay afinidades', () => {
    expect(pickCromo([], profile).id).toBe('gato-gamin');
  });

  it('devuelve también la decisión highlight', () => {
    const decisions: Decision[] = [
      { cartaId: 'a', opcionElegida: 'si', delta: { ahorro: 50 }, cromoAffinity: { 'gato-jefe': 3 }, highlight: 'priorizaste lo necesario' },
    ];
    const r = pickCromo(decisions, profile);
    expect(r.highlight).toBe('priorizaste lo necesario');
  });
});
```

**Step 2: Implementar**

```ts
import type { Decision } from '@domain/game-state/decision';
import type { ResolvedProfile } from '@domain/player-profile/player-profile';
import { CROMOS, type Cromo, type CromoId } from './cromo';

export interface CromoPick {
  readonly cromo: Cromo;
  readonly id: CromoId;
  readonly highlight: string | undefined;
}

export function pickCromo(decisions: readonly Decision[], _profile: ResolvedProfile): CromoPick {
  const totals: Record<string, number> = {};
  for (const d of decisions) {
    for (const [k, v] of Object.entries(d.cromoAffinity)) {
      totals[k] = (totals[k] ?? 0) + v;
    }
  }
  const ranked = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const winnerId = (ranked[0]?.[0] ?? 'gato-gamin') as CromoId;
  const cromo = CROMOS[winnerId];

  // Decisión de mayor impacto absoluto (suma de |delta|) para el highlight
  let bestHighlight: string | undefined;
  let bestImpact = -1;
  for (const d of decisions) {
    if (!d.highlight) continue;
    const impact = Math.abs(d.delta.ahorro ?? 0) + Math.abs(d.delta.bienestar ?? 0)
      + Math.abs(d.delta.reputacion ?? 0) + Math.abs(d.delta.defensa ?? 0);
    if (impact > bestImpact) {
      bestImpact = impact;
      bestHighlight = d.highlight;
    }
  }

  return { cromo, id: winnerId, highlight: bestHighlight };
}
```

**Step 3: Tests PASS + commit**

```bash
cd app && npm run test
git add app/src/domain/cromo/
git commit -m "feat(domain): pickCromo con scoring de afinidad y highlight"
```

---

## Task 3: `composeMichiPhrase` (TDD)

**Files:**
- Create: `app/src/domain/cromo/compose-phrase.ts`
- Create: `app/src/domain/cromo/compose-phrase.test.ts`

**Step 1: Test**

```ts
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
```

**Step 2: Implementar**

```ts
import type { Cromo } from './cromo';

export function composeMichiPhrase(cromo: Cromo, nombre: string, highlight: string | undefined): string {
  return cromo.fraseTemplate
    .replaceAll('{nombre}', nombre)
    .replaceAll('{highlight}', highlight ?? 'tomaste decisiones interesantes');
}
```

**Step 3: Tests PASS + commit**

```bash
git add app/src/domain/cromo/
git commit -m "feat(domain): composeMichiPhrase con interpolación segura"
```

---

## Task 4: Feature `EnvelopeReveal` animado

**Files:**
- Modify: `app/src/features/envelope-reveal/EnvelopeReveal.tsx`

```tsx
import { motion } from 'framer-motion';
import { Bioma } from '@shared/ui/Bioma';
import { Michi } from '@shared/ui/Michi';
import { useGameContext } from '@shared/hooks/use-game-context';

export function EnvelopeReveal() {
  const { profile, goTo } = useGameContext();

  return (
    <Bioma bucket={profile.bucket} className="h-full">
      <div className="h-full flex flex-col items-center justify-center gap-6 px-6 text-center">
        <h2 className="font-display text-2xl text-michi-dark">
          ¡Tu sobre está listo, {profile.nombre}!
        </h2>
        <motion.button
          onClick={() => goTo('cromo-card')}
          whileTap={{ scale: 0.9 }}
          className="relative"
        >
          <motion.div
            className="absolute inset-0 rounded-full bg-michi-coin/40 blur-2xl"
            animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.8, 0.4] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          />
          <img src="/assets/sobre.png" alt="Sobre épico" className="relative w-52 animate-floaty" />
        </motion.button>
        <p className="text-sm text-michi-dark/70">Tócalo para abrirlo</p>
        <Michi mood="celebra-pie" size={100} />
      </div>
    </Bioma>
  );
}
```

---

## Task 5: Feature `CromoCard` con html2canvas

**Files:**
- Create: `app/src/features/cromo-card/share-card.ts`
- Modify: `app/src/features/cromo-card/CromoCard.tsx`

**Step 1: Utility de compartir**

```ts
import html2canvas from 'html2canvas';

export async function downloadCardAsPng(el: HTMLElement, filename: string): Promise<void> {
  const canvas = await html2canvas(el, { backgroundColor: null, scale: 2, useCORS: true });
  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function shareCardNative(el: HTMLElement, filename: string, text: string): Promise<boolean> {
  if (!('share' in navigator)) return false;
  const canvas = await html2canvas(el, { backgroundColor: null, scale: 2, useCORS: true });
  const blob: Blob | null = await new Promise((res) => canvas.toBlob(res, 'image/png'));
  if (!blob) return false;
  const file = new File([blob], filename, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], text, title: 'Mi cromo Michi Money' });
    return true;
  }
  return false;
}
```

**Step 2: Componente**

```tsx
import { useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { useGameContext } from '@shared/hooks/use-game-context';
import { pickCromo } from '@domain/cromo/pick-cromo';
import { composeMichiPhrase } from '@domain/cromo/compose-phrase';
import { Michi } from '@shared/ui/Michi';
import { downloadCardAsPng, shareCardNative } from './share-card';

export function CromoCard() {
  const { profile, state, goTo } = useGameContext();
  const cardRef = useRef<HTMLDivElement>(null);

  const pick = useMemo(() => pickCromo(state.decisions, profile), [state.decisions, profile]);
  const phrase = useMemo(
    () => composeMichiPhrase(pick.cromo, profile.nombre, pick.highlight),
    [pick, profile.nombre],
  );

  async function compartir() {
    if (!cardRef.current) return;
    const ok = await shareCardNative(cardRef.current, `michi-${pick.id}.png`, phrase);
    if (!ok) await downloadCardAsPng(cardRef.current, `michi-${pick.id}.png`);
  }

  function reiniciar() {
    localStorage.removeItem('michimoney:profile');
    window.location.reload();
  }

  return (
    <div className="h-full flex flex-col items-center justify-center p-4 gap-4 bg-gradient-to-b from-michi-cream to-michi-sky/30">
      <motion.div
        ref={cardRef}
        initial={{ opacity: 0, y: 20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 100, damping: 14 }}
        className="panel max-w-sm w-full text-center bg-white"
      >
        <h3 className="text-xs font-bold text-michi-orange uppercase tracking-wider">
          {profile.nombre}, desbloqueaste
        </h3>
        <h2 className="font-display text-2xl my-1">{pick.cromo.nombre}</h2>
        <p className="text-xs text-michi-dark/60 mb-2">{pick.cromo.etiqueta}</p>
        <img src={pick.cromo.imagen} alt={pick.cromo.nombre} className="w-48 mx-auto" />
        <div className="grid grid-cols-2 gap-2 my-3 text-xs">
          <div>💰 Ahorro: <b>{state.score.ahorro}</b></div>
          <div>😊 Bienestar: <b>{state.score.bienestar}</b></div>
          <div>⭐ Reputación: <b>{state.score.reputacion}</b></div>
          <div>🛡️ Defensa: <b>{state.score.defensa}</b></div>
        </div>
        <p className="text-sm italic text-michi-dark/80 px-2">{phrase}</p>
        <img src="/assets/logo/isotipo.png" alt="Michi Money" className="w-12 mx-auto mt-3 opacity-70" />
      </motion.div>

      <div className="flex gap-3">
        <button onClick={compartir} className="btn-primary">📸 Compartir</button>
        <button onClick={reiniciar} className="btn-primary bg-michi-purple">🔄 De nuevo</button>
      </div>

      <div className="hidden"><Michi mood="celebra-pie" /></div>
    </div>
  );
}
```

**Step 3: Commit**

```bash
git add app/src/features/envelope-reveal/ app/src/features/cromo-card/
git commit -m "feat(closing): EnvelopeReveal animado + CromoCard con html2canvas"
```

---

## Task 6: Contrato final con el compañero — documento de integración

**Files:**
- Create: `docs/integration/handshake-con-onboarding-de-voz.md`

```markdown
# Handshake con el agente de voz (Parte 1)

Este documento describe el contrato exacto entre el agente IA por voz
(que construye el compañero) y el juego "Vida Express" (mi parte).

## Qué entrega Parte 1

Un objeto `PlayerProfile` con esta forma:

```ts
type PlayerProfile = {
  nombre: string;             // no vacío
  edad: number;               // entero entre 8 y 18 inclusive
  genero: 'M' | 'F' | 'O';
};
```

## Cómo lo entrega (3 mecanismos soportados, en orden de prioridad)

1. **Query param `?profile=<json-url-encoded>`**
   - Ejemplo: `/juego?profile=%7B%22nombre%22%3A%22Paul%22%2C%22edad%22%3A12%2C%22genero%22%3A%22M%22%7D`
   - Útil si las dos apps están en dominios distintos.

2. **localStorage clave `michimoney:profile`**
   - `localStorage.setItem('michimoney:profile', JSON.stringify(profile))`
   - Antes de redirigir a `/juego`. Persiste entre sesiones.
   - Recomendado.

3. **Evento custom (live update)**
   - `window.dispatchEvent(new CustomEvent('michimoney:profile-updated'))`
   - El juego reacciona recargando para leer el nuevo profile.

## Si nada llega

El juego usa un `MOCK_PROFILE` (`Paul, 12, M`) para desarrollo y demo
si no hay conexión con la Parte 1.

## Validación

El juego rechaza profiles inválidos (sin nombre, edad fuera de [8,18],
género no permitido) y cae al mock.

## Test E2E manual

```js
// En la consola del navegador del juego
localStorage.setItem('michimoney:profile', JSON.stringify({
  nombre: 'Ana', edad: 9, genero: 'F'
}));
location.reload();
// Esperado: HUD muestra "Ana", bioma KID (nubes)
```
```

**Commit:**

```bash
mkdir -p docs/integration
# (Write tool ya creó el archivo)
git add docs/integration/
git commit -m "docs(integration): handshake con onboarding de voz del compañero"
```

---

## Task 7: Smoke test end-to-end completo

**Step 1:** `cd app && npm run dev`

**Step 2:** Probar 3 perfiles distintos:

```js
// Perfil 1: niña pequeña
localStorage.setItem('michimoney:profile', JSON.stringify({ nombre: 'Lucía', edad: 9, genero: 'F' }));
location.reload();
// → bioma kid, contenido suave, cromo final

localStorage.setItem('michimoney:profile', JSON.stringify({ nombre: 'Mateo', edad: 13, genero: 'M' }));
location.reload();
// → bioma tween, dilemas de préstamos y ahorro

localStorage.setItem('michimoney:profile', JSON.stringify({ nombre: 'Sofía', edad: 17, genero: 'F' }));
location.reload();
// → bioma teen, cripto/crédito/fraudes
```

**Step 3:** En cada uno: llegar al cromo final y verificar:
- La frase incluye el nombre.
- La frase referencia una decisión real (highlight).
- El botón "Compartir" descarga PNG (o invoca share nativo en móvil).
- "De nuevo" reinicia limpiando localStorage.

**Step 4:** Verify total

Run: `cd app && npm run verify && npm run test`
Expected: PASS.

---

## Task 8: Build de producción y deploy a Vercel

**Step 1:** Crear `app/vercel.json`

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

**Step 2:** Build local

Run: `cd app && npm run build`
Expected: `dist/` creado, sin errores.

**Step 3:** Probar build localmente

Run: `cd app && npm run preview`
Abrir URL local, validar que todo funciona en build de producción.

**Step 4:** Deploy

```bash
cd /Users/mac/Documents/hackathon/app
npx vercel --yes
# Seguir prompts: scope, link/create project, settings (Vite preset auto)
npx vercel --prod
```

**Step 5:** Validar URL pública en móvil

Abrir la URL en un teléfono real. Probar el flujo completo. Confirmar que el "Compartir" usa el share nativo del móvil.

**Step 6:** Documentar URL en el doc principal

Editar `docs/plans/2026-05-23-vida-express-design.md`, agregar al final:

```markdown
## URL de demo

- Producción: https://<tu-deploy>.vercel.app/juego
- Cómo pasarle un perfil: `?profile=<json-url-encoded>` (ver `docs/integration/handshake-con-onboarding-de-voz.md`)
```

**Commit:**

```bash
git add app/vercel.json docs/plans/2026-05-23-vida-express-design.md
git commit -m "chore(deploy): vercel.json + URL de demo documentada"
```

---

## Task 9: Demo prep — perfil "demo" listo en URL

**Files:**
- Modify: `app/src/features/onboarding-bridge/use-player-profile.ts`

**Step 1: Soportar `?demo=<bucket>` para presentación en vivo**

Agregar al hook (antes del fallback mock):

```ts
function readDemoProfile(): PlayerProfile | null {
  const params = new URLSearchParams(window.location.search);
  const demo = params.get('demo');
  if (!demo) return null;
  switch (demo) {
    case 'kid':   return { nombre: 'Lucía', edad: 9,  genero: 'F' };
    case 'tween': return { nombre: 'Mateo', edad: 13, genero: 'M' };
    case 'teen':  return { nombre: 'Sofía', edad: 17, genero: 'F' };
    default:      return null;
  }
}
```

Y usarlo en `usePlayerProfile` antes del mock:

```ts
return readProfileFromUrl() ?? readDemoProfile() ?? readProfileFromStorage() ?? MOCK_PROFILE;
```

**Step 2: Re-deploy**

```bash
cd app && npm run build && npx vercel --prod
```

**Step 3: URLs de demo listas para jueces**

- `https://<deploy>.vercel.app/?demo=kid`
- `https://<deploy>.vercel.app/?demo=tween`
- `https://<deploy>.vercel.app/?demo=teen`

Cada una arranca con un perfil distinto y se ve un bioma diferente — muestra la personalización al instante.

**Commit:**

```bash
git add app/src/features/onboarding-bridge/
git commit -m "feat(demo): soporte ?demo=kid|tween|teen para presentación"
```

---

## Task 10: Verify final + merge a main + tag

**Step 1:** Última verify

```bash
cd app && npm run verify && npm run test && npm run build
```

Expected: PASS todo.

**Step 2:** Merge a main

```bash
cd /Users/mac/Documents/hackathon
git checkout main
git merge develop --no-ff -m "release: MVP Vida Express v1.0.0"
git tag v1.0.0-mvp
git checkout develop
```

**Step 3:** Commit de cierre del Plan 4 (si quedaron archivos)

```bash
git status
git add -A 2>/dev/null && git commit -m "$(cat <<'EOF'
feat(release): Plan 4 cerrado — cierre, integración y deploy

- pickCromo y composeMichiPhrase en dominio (con tests)
- EnvelopeReveal animado
- CromoCard con html2canvas (download + share nativo)
- Contrato con compañero documentado
- vercel.json + deploy a producción
- Modo ?demo=<bucket> para presentación
- Merge a main + tag v1.0.0-mvp

MVP listo para hackathon.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)" || echo "(sin cambios pendientes)"
```

---

## Definition of Done — Plan 4

- [ ] `pickCromo` y `composeMichiPhrase` con tests verdes.
- [ ] EnvelopeReveal animado y conectado.
- [ ] CromoCard exporta PNG (html2canvas) y usa share nativo en móvil.
- [ ] `docs/integration/handshake-con-onboarding-de-voz.md` publicado.
- [ ] Deploy a Vercel verificado en móvil real.
- [ ] URLs `?demo=kid|tween|teen` listas para jueces.
- [ ] `npm run verify && npm run test && npm run build` PASA.
- [ ] Merge `develop → main`, tag `v1.0.0-mvp`.

**Resultado:** MVP de Vida Express live, jugable end-to-end, listo para la prueba escolar y la demo del concurso.
