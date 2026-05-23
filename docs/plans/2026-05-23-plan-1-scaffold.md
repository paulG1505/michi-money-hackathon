# Plan 1 — Scaffold del Proyecto (Vida Express)

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Dejar el proyecto Vite + React + TS + Tailwind levantando con estructura Screaming Architecture, ESLint estricto, paths aliases y un App.tsx mínimo verificable en navegador.

**Architecture:** Screaming Architecture (carpetas revelan el dominio del juego), separación temprana de `domain/` (lógica pura) y `features/` (UI), `shared/` para componentes UI genéricos. Sin React Router (la navegación entre pantallas se maneja con una state machine en GameProvider, no con URLs — más simple para SPA de 1 sola sesión).

**Tech Stack:** Vite 8, React 19, TypeScript 6, TailwindCSS 3, Framer Motion 12, html2canvas 1, ESLint 10.

**Branch:** `develop`. Cada task termina con commit en `develop`.

**Diseño base:** `docs/plans/2026-05-23-vida-express-design.md`.

---

## Task 1: Crear estructura de carpetas Screaming Architecture

**Files:**
- Create: `app/src/domain/.gitkeep`
- Create: `app/src/features/.gitkeep`
- Create: `app/src/shared/.gitkeep`
- Create: `app/src/app/.gitkeep`

**Step 1: Crear las carpetas**

```bash
cd /Users/mac/Documents/hackathon/app
mkdir -p src/domain/{player-profile,game-state,cromo}
mkdir -p src/features/{generating-screen,world-map,metrics-hud,station-casa,station-tienda,station-banco,station-internet,envelope-reveal,cromo-card,onboarding-bridge}
mkdir -p src/shared/{ui,hooks,lib}
mkdir -p src/app
touch src/domain/.gitkeep src/features/.gitkeep src/shared/.gitkeep src/app/.gitkeep
```

**Step 2: Verificar estructura**

Run: `tree src -L 2 -I node_modules` (o `find src -type d | sort`)

Expected: ver las 4 carpetas raíz (`domain`, `features`, `shared`, `app`) con sus subcarpetas.

**Step 3: Mover archivos existentes a las nuevas ubicaciones**

```bash
mv src/App.tsx src/app/App.tsx
mv src/main.tsx src/app/main.tsx
mv src/index.css src/app/index.css
# App.css y assets default se pueden borrar — los reemplazamos
rm -f src/App.css
rm -rf src/assets
```

**Step 4: Actualizar `index.html` para que cargue `/src/app/main.tsx`**

Editar `app/index.html`, cambiar:
```html
<script type="module" src="/src/main.tsx"></script>
```
por:
```html
<script type="module" src="/src/app/main.tsx"></script>
```

**Step 5: Actualizar import en `main.tsx`**

`src/app/main.tsx` debe importar `./App` y `./index.css`. Verificar que los imports apunten a las rutas locales nuevas.

---

## Task 2: Configurar Tailwind (directives + reset)

**Files:**
- Modify: `app/src/app/index.css`

**Step 1: Reemplazar contenido por directives + base styles**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Nunito:wght@400;600;700;800&display=swap');

@layer base {
  html, body, #root {
    height: 100%;
    margin: 0;
    font-family: 'Nunito', system-ui, sans-serif;
    background: #FBE9D7;
    color: #2E2A2A;
    overscroll-behavior: none;
  }
  /* Mobile-first: el juego se ve como app vertical centrada en desktop */
  #root {
    max-width: 430px;
    margin: 0 auto;
    min-height: 100vh;
    min-height: 100dvh;
    background: #FBE9D7;
    box-shadow: 0 0 40px rgba(0,0,0,0.08);
    overflow: hidden;
    position: relative;
  }
}

@layer components {
  .btn-primary {
    @apply px-6 py-3 rounded-2xl bg-michi-orange text-white font-bold shadow-md
           active:scale-95 transition-transform;
  }
  .panel {
    @apply rounded-3xl bg-white/80 backdrop-blur p-5 shadow-md;
  }
}
```

**Step 2: Verificar que el postcss.config.js usa Tailwind v3 (ya creado por `npx tailwindcss init -p`)**

Leer `app/postcss.config.js`. Debe contener `tailwindcss` y `autoprefixer`. Si no, dejarlo así:

```js
export default {
  plugins: { tailwindcss: {}, autoprefixer: {} },
};
```

---

## Task 3: Configurar paths aliases (`@domain`, `@features`, `@shared`, `@app`)

**Files:**
- Modify: `app/tsconfig.app.json`
- Modify: `app/vite.config.ts`

**Step 1: Agregar aliases en `tsconfig.app.json`**

Dentro de `compilerOptions`, agregar:

```json
"baseUrl": ".",
"paths": {
  "@domain/*": ["src/domain/*"],
  "@features/*": ["src/features/*"],
  "@shared/*": ["src/shared/*"],
  "@app/*": ["src/app/*"]
}
```

**Step 2: Reemplazar `vite.config.ts` con resolución de aliases**

```ts
import { defineConfig } from 'vite';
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
});
```

**Step 3: Verificar que `tsc -b` no falla**

Run: `cd app && npx tsc -b --noEmit`
Expected: sin errores.

---

## Task 4: Activar TypeScript strict y configurar ESLint del proyecto

**Files:**
- Modify: `app/tsconfig.app.json`
- Modify: `app/eslint.config.js`

**Step 1: Asegurar flags strict en `tsconfig.app.json`**

Dentro de `compilerOptions` deben estar:

```json
"strict": true,
"noUnusedLocals": true,
"noUnusedParameters": true,
"noFallthroughCasesInSwitch": true,
"noImplicitOverride": true,
"noUncheckedIndexedAccess": true
```

**Step 2: Reglas ESLint específicas del proyecto**

Reemplazar el contenido del `app/eslint.config.js` por:

```js
import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';
import { globalIgnores } from 'eslint/config';

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommendedTypeChecked,
      reactHooks.configs['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
]);
```

**Step 3: Agregar scripts en `package.json`**

Editar `app/package.json`, en `"scripts"` añadir/asegurar:

```json
"lint": "eslint .",
"typecheck": "tsc -b --noEmit",
"verify": "npm run typecheck && npm run lint"
```

**Step 4: Probar**

Run: `cd app && npm run verify`
Expected: PASS (puede no haber archivos aún, lo importante es que no rompa).

---

## Task 5: Crear `App.tsx` placeholder con look-and-feel Michi Money

**Files:**
- Modify: `app/src/app/App.tsx`

**Step 1: Reemplazar contenido por placeholder**

```tsx
export default function App() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-6 text-center">
      <h1 className="font-display text-4xl font-bold text-michi-orange mb-2">
        Vida Express
      </h1>
      <p className="text-michi-dark/70 mb-6">
        Hackathon Michi Money · scaffold listo
      </p>
      <span className="text-5xl animate-floaty">🐱</span>
    </main>
  );
}
```

**Step 2: Verificar que `main.tsx` está limpio**

Reemplazar `src/app/main.tsx` por:

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

---

## Task 6: Levantar dev server y validar en navegador

**Step 1: Arrancar Vite**

Run: `cd app && npm run dev`
Expected: ver `Local: http://localhost:5173/` en consola.

**Step 2: Abrir en navegador**

Abrir `http://localhost:5173` y validar visualmente:
- Fondo crema cálido.
- Título "Vida Express" en naranja Michi.
- Emoji gato flotando.
- Layout vertical centrado tipo móvil (con borde de sombra en desktop).

**Step 3: Detener dev server**

`Ctrl+C` en la terminal donde corre Vite.

---

## Task 7: Verificar `verify` y build de producción

**Step 1: Lint + typecheck**

Run: `cd app && npm run verify`
Expected: PASS sin errores ni warnings que rompan.

**Step 2: Build producción**

Run: `cd app && npm run build`
Expected: completa sin errores; genera `dist/` con `index.html` y assets.

**Step 3: Confirmar tamaño razonable**

Run: `du -sh app/dist`
Expected: menor a 1 MB (sin assets pesados todavía).

---

## Task 8: Commit final del Plan 1

**Step 1: Revisar cambios**

Run: `git status --short`
Expected: cambios en `app/*` (estructura nueva, configs, App).

**Step 2: Commit en `develop`**

```bash
git add app/
git commit -m "$(cat <<'EOF'
feat(scaffold): estructura Screaming Architecture + Tailwind + ESLint estricto

- src/{domain,features,shared,app}/ con subcarpetas por feature
- Tailwind 3 con paleta Michi y tipografía Nunito/Fredoka
- Path aliases @domain, @features, @shared, @app
- TypeScript strict con noUncheckedIndexedAccess
- ESLint con consistent-type-imports y rules del proyecto
- App placeholder con look Michi Money

Plan 1/4 completado.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

**Step 3: Verificar branch**

Run: `git log --oneline -3 && git branch --show-current`
Expected: HEAD en `develop`, commit reciente con mensaje del Plan 1.

---

## Definition of Done — Plan 1

- [ ] Estructura `src/{domain,features,shared,app}/` creada.
- [ ] Tailwind directives en `index.css` y paleta Michi en `tailwind.config.js`.
- [ ] Path aliases funcionando en TS y Vite.
- [ ] `npm run dev` levanta y se ve el placeholder.
- [ ] `npm run verify` pasa.
- [ ] `npm run build` pasa.
- [ ] Commit `feat(scaffold): ...` en `develop`.

**Siguiente:** Plan 2 — Pantallas base y flujo principal.
