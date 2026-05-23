# Vida Express — Guía para Claude Code

Juego web de educación financiera para niños/adolescentes (8–18) construido en un hackathon de 1 día. Diseño de referencia: `docs/plans/2026-05-23-vida-express-design.md`.

## Estructura del repo

```
hackathon/
├── app/                                # ← proyecto Vite (TODO el código corre aquí)
│   ├── src/
│   │   ├── app/          # App.tsx, GameProvider, game-context, main.tsx
│   │   ├── domain/       # cromo, game-state, player-profile (lógica pura)
│   │   ├── features/     # una carpeta por pantalla/estación
│   │   │   ├── generating-screen
│   │   │   ├── world-map
│   │   │   ├── metrics-hud
│   │   │   ├── station-casa       # swipe de cartas
│   │   │   ├── station-tienda     # drag & drop con presupuesto
│   │   │   ├── station-banco      # tap rápido (en progreso)
│   │   │   ├── station-internet   # detección de phishing
│   │   │   ├── envelope-reveal
│   │   │   ├── cromo-card
│   │   │   └── onboarding-bridge  # recibe perfil del compañero
│   │   └── shared/       # hooks, lib, ui reutilizables
│   ├── public/assets/    # michi/ biomas/ cromos/ productos/ sobre.png logo/
│   ├── vite.config.ts    # alias: @app @domain @features @shared
│   └── package.json
├── docs/plans/           # plan de diseño + 4 sub-planes de implementación
└── RECURSOS GRÁFICOS MICHI MONEY/   # assets crudos
```

**El working dir efectivo es `app/`.** Cualquier `pnpm`/`npm`/`vite` se ejecuta desde ahí.

## Skills locales instaladas

En `.claude/skills/`:

- **`responsive-craft`** (kylezantos) — invocar cuando el usuario mencione responsive, mobile, breakpoints, viewport, "se rompe en móvil", layouts adaptativos. Tres modos: `audit` (transformar existente), `build` (desde cero), `preview` (multi-breakpoint). Útil para Vida Express porque casi toda la UI es position absolute con valores fijos pensada en 390×780 (iPhone) y necesita validación en otros viewports.
- **`frontend-design`** (anthropics oficial) — invocar cuando el usuario pida construir un componente/página nuevo o pulir estética (tipografía, color, motion, "que no se vea genérico"). NO cubre responsive.

## Git: los commits los hace el usuario

**No crear commits salvo que el usuario lo pida explícitamente.** Incluso cuando un plan o skill incluya pasos de `git commit`, ignóralos: ese paso lo hace el usuario manualmente. Deja los cambios en el working tree y reporta qué archivos quedaron modificados/creados para que él decida cuándo y cómo agruparlos en commits.

## Comandos

Desde `app/`:

| Acción | Comando |
|---|---|
| Dev server | `pnpm dev` |
| Build prod | `pnpm build` |
| Typecheck | `pnpm typecheck` |
| Lint | `pnpm lint` |
| Verify (typecheck + lint) | `pnpm verify` |
| Tests | `pnpm test` (run) / `pnpm test:watch` |
| Preview build | `pnpm preview` |

**Gestor de paquetes: pnpm** (por seguridad de supply chain — npm CLI no bloquea scripts `postinstall` por defecto; pnpm v10+ sí).

## Stack

- **Vite 8 + React 19 + TypeScript** (strict, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`)
- **TailwindCSS 3** para estilos
- **Framer Motion 12** para swipe, drag&drop, transiciones
- **html2canvas** para exportar la tarjeta final compartible
- **Estado:** `useReducer` global + Context (`@app/GameProvider`)
- **Persistencia:** localStorage (perfil + último resultado)
- **Sin backend, sin LLM en runtime.**

## Path aliases

Configurados en `vite.config.ts` y `tsconfig.app.json`:

```ts
import { GameProvider } from '@app/GameProvider';
import type { PlayerProfile } from '@domain/player-profile';
import { CasaStation } from '@features/station-casa/CasaStation';
import { Button } from '@shared/ui/Button';
```

## Contrato con la parte del compañero

La parte 1 (voz Michi + onboarding) entrega:

```ts
type PlayerProfile = {
  nombre: string;
  edad: number;       // 8–18
  genero: 'M' | 'F' | 'O';
};
```

Mecanismo de entrega: query params / localStorage / postMessage (TBD). Vive en `features/onboarding-bridge`.

## Flujo de la app (~5 min de sesión)

```
GeneratingScreen (~5 s)
  ↓
WorldMap  →  Casa (swipe)  →  Tienda (drag&drop)  →  Banco (tap)  →  Internet (phishing)
  ↓                                                                            ↓
MetricsHUD persistente: 💰 Ahorro · 😊 Bienestar · ⭐ Reputación · 🛡️ Defensa
  ↓
EnvelopeReveal  →  CromoCard (1 de 10) + botón Compartir (html2canvas)
```

Cada estación devuelve un `Score` parcial sobre las 4 métricas. `utils/scoring.ts` mapea el total al cromo dominante de los 10 arquetipos.

## Buckets de edad → bioma → tono

| Bucket | Bioma | Contenido |
|---|---|---|
| 8–10 | Nubes / Fantasía | Mesada, dulces, alcancía |
| 11–14 | Edificios / Minero | Metas de ahorro, presupuesto, mensajes sospechosos |
| 15–18 | Espacial / Industrial | Inversión, crédito, fraudes complejos |

El bucket condiciona: bioma del mapa, productos de la Tienda, velocidad del Banco, contenido de los mensajes de Internet, y el tie‑break del cromo final.

## Convenciones de código

- **Domain puro:** `src/domain/` no importa de React ni de `features/`. Tipos + funciones de scoring/decisión.
- **Features autocontenidas:** cada carpeta de `features/` exporta su componente principal; mantén data local (`*-config.data.ts`, `*-cards.data.ts`) junto al componente que la consume.
- **Sin `any`**, sin `// @ts-ignore`. `noUncheckedIndexedAccess` activado: accesos a arrays/records devuelven `T | undefined`.
- **Textos en español** (es-MX neutro). Interpolación con templates: `Vamos a la tienda, ${nombre}.`
- **Animaciones:** preferir `Framer Motion` declarativo sobre `requestAnimationFrame`.
- **Sin sonido en v1.** Sin i18n. Sin login. Sin leaderboard.

## El agente "Michi Money" (ilusión, no LLM)

No hay llamadas a LLM. La presencia del agente se logra con:

1. Templates con `{nombre}` y `{edad}` interpolados.
2. `GeneratingScreen` (~5 s) con mensajes rotativos = teatro de "estoy generando tu mundo".
3. Reacciones pre‑escritas por estación + cambio de sprite (`Idle`, `Profesor`, `Celebrando`, `Desagrado`, `Triste`, `Amor`, etc. en `public/assets/michi/`).
4. Frase final del cromo: plantilla + nombre + referencia a la decisión de mayor impacto.

Si en el futuro se conecta a un LLM, el punto de cambio es **una sola función** (probable `generateContent(profile)`); el resto queda intacto.

## Despliegue

Vercel. Sin backend. La build sirve desde `app/dist/`.

## Recortes deliberados (YAGNI)

- Mi parte **no implementa onboarding** — lo hace el compañero.
- Sin LLM en runtime, sin backend, sin login, sin leaderboard.
- Mapa **top‑down 2D simple**, no isométrico.
- Solo español, sin sonido en v1.

## Estado actual (rama `develop`)

Implementado: scaffold, GameProvider con `decisions`, vida-express design, `CasaStation` (swipe), `TiendaStation` (drag&drop con presupuesto). En progreso: `BancoStation` (`station-banco/banco-config.data.ts` aún sin trackear).

Pendiente: Banco · Internet · EnvelopeReveal · CromoCard · scoring final · share via html2canvas · deploy.

## Documentos clave

- **Diseño general:** `docs/plans/2026-05-23-vida-express-design.md`
- **Sub-planes ejecutables:**
  - `docs/plans/2026-05-23-plan-1-scaffold.md`
  - `docs/plans/2026-05-23-plan-2-pantallas-base.md`
  - `docs/plans/2026-05-23-plan-3-estaciones.md`
  - `docs/plans/2026-05-23-plan-4-cierre-deploy.md`

Lee el documento de diseño antes de tocar una estación nueva — define el contenido por bucket, el algoritmo de scoring y los 10 cromos.
