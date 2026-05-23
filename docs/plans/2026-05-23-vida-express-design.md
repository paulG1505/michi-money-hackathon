# Vida Express — Diseño del MVP

**Fecha:** 2026-05-23
**Equipo:** 2 personas
**Contexto:** Hackathon de 1 día. Juego web de educación financiera para niños de 8 a 18 años. Prueba en escuelas con votación externa; gana el más votado.

## Concepto en una línea

Un agente IA por voz (Michi Money) saluda al niño y construye un **mundo personalizado de 4 estaciones** en un bioma elegido según su edad. Al completar las 4 estaciones, abre un sobre épico que revela uno de los 10 cromos coleccionables según su perfil financiero.

## División de trabajo

| Persona | Responsabilidad | Entrega |
|---|---|---|
| **Compañero (Parte 1)** | Interfaz por voz de Michi: saludo + conversación + captura | Objeto `{ nombre, edad, genero }` |
| **Yo (Parte 2)** | Desde "Diseñando tu aventura..." hasta tarjeta compartible | Juego completo + cromo final |

**Contrato de integración (a confirmar):**
```ts
type PlayerProfile = {
  nombre: string;
  edad: number;       // 8-18
  genero: 'M' | 'F' | 'O';
};
```
Mecanismo: query params en URL, localStorage, postMessage, o estado compartido (depende de cómo lo monten).

## Por qué este formato gana el concurso

- **Impacto inmediato con voz IA** (parte del compañero) → demo "wow" en los primeros 5 s.
- **Mundo visualmente distinto por edad** → los biomas del partner se usan de verdad. Refuerza "esta IA me hizo este mundo".
- **4 mecánicas distintas** → variedad real, parece un juego completo, no demo de cartas.
- **Cierre viral con coleccionable** → "¿cuál te tocó?" entre amigos = motor del voto.

## Flujo de la sesión (~5 min)

```
PARTE COMPAÑERO
0:00  Saludo por voz de Michi
0:30  Conversación: nombre / edad / género
1:30  Entrega 3 inputs → arranca mi parte

PARTE MÍA
1:30  "Diseñando tu aventura..." (~5 s)
1:35  Mapa de 4 estaciones en bioma según edad
1:40  Estación 1 — Casa       (~45 s)
2:25  Estación 2 — Tienda     (~45 s)
3:10  Estación 3 — Banco      (~45 s)
3:55  Estación 4 — Internet   (~45 s)
4:40  Sobre épico → revela del cromo
5:00  Tarjeta compartible + botón compartir
```

## Las 4 estaciones (núcleo del juego)

### 🏠 Casa — Decisión narrativa (swipe)
- 2-3 cartas con dilemas familiares: mesada, compartir, gasto impulsivo.
- Swipe izquierda/derecha con `Framer Motion`.
- Cada respuesta modifica métricas.

### 🛒 Tienda — Drag & drop con presupuesto
- Estante con 8-10 productos (juguetes, dulces, ropa, libros, gadgets según edad).
- Presupuesto visible arriba: `$50 restantes`.
- Arrastrar productos al carrito; el total se actualiza en vivo.
- "Comprar" cierra la estación. Se evalúa: ¿gastó todo? ¿priorizó? ¿quedó con ahorro?

### 🏦 Banco — Tap rápido
- Caen monedas (🪙) y tentaciones (🍭🎮📱) desde arriba durante 25 s.
- Toca monedas → van a la alcancía (suma ahorro).
- Toca tentaciones → desaparecen (resistencia).
- Si tocas mal o dejas caer monedas: penaliza.
- Velocidad y proporción ajustadas por bucket.

### 📱 Internet — Detección de mensajes sospechosos
- Llegan mensajes uno a uno (estilo bandeja chat).
- Cada uno: legítimo o sospechoso.
- 3 botones: ✅ Confiar / 🚫 Bloquear / 👀 Verificar.
- Contenido por bucket:
  - **8-10:** "tu amigo te pide tu clave del juego para 'ayudarte'"
  - **11-14:** "tu primo te dice que le mandes saldo"
  - **15-18:** "ganaste un iPhone, da clic aquí"

## Métricas vivas (HUD persistente)

Visibles durante las 4 estaciones, se actualizan en tiempo real:
- 💰 **Ahorro**
- 😊 **Bienestar**
- ⭐ **Reputación**
- 🛡️ **Defensa** (aparece en Internet o desde el inicio para 15-18)

## Buckets de edad y biomas

| Bucket | Bioma | Tono de contenido |
|---|---|---|
| **8-10** | Nubes / Fantasía | Mesada, dulces, alcancía, primeras decisiones digitales |
| **11-14** | Edificios / Minero | Metas de ahorro, presupuesto real, primer trabajo, mensajes sospechosos |
| **15-18** | Espacial / Industrial | Inversión, crédito, fraudes complejos, decisiones de futuro |

## El agente IA — Michi Money (en mi parte)

Aparece en:
1. **Generando:** animación con Michi al centro y mensajes que rotan ("Analizando tu edad...", "Personalizando con tu nombre, {nombre}...").
2. **Mapa:** sprite caminando entre estaciones, indicando con la pata cuál sigue.
3. **Pre-estación:** burbuja con instrucción ("Vamos a la tienda, {nombre}, ¿qué te llevas con $50?").
4. **Post-estación:** reacción contextual ("¡Bien hecho!" / "Hmm, eso te costó", sprite cambia).
5. **Sobre épico:** presentador.
6. **Cromo final:** analista con frase compuesta que referencia una decisión real.

Sprites usados: `Idle.png`, `Gato profesor.png`, `Gato Celebrando (salto).png`, `Gato Celebrando (de pie).png`, `Gato desagrado.png`, `Gato triste.png`, `Gato cocinando.png`, `gato amor.png`.

## Estrategia del agente: ilusión vs. realidad

**No hay LLM en runtime.** Toda la "presencia del agente" en mi parte es percibida con 4 trucos:

1. **Templates + interpolación de `{nombre}` y `{edad}`** en cada texto del juego.
2. **Animación "Diseñando tu aventura"** (~5 s) con mensajes rotativos = carga del JSON local con vestido de generación IA.
3. **Reacciones pre-escritas por estación** + cambio de sprite según resultado = se siente reactivo.
4. **Frase final del cromo compuesta** con plantilla + nombre + referencia a UNA decisión real (la de mayor impacto).

En producción post-hackathon: una sola función `generateContent(profile)` se cambia para llamar a API real. El resto del código queda intacto.

## Cierre: sobre épico + cromo coleccionable

Aprovechamos los **10 cromos del partner** como arquetipos finales:

| Cromo | Perfil | Condición |
|---|---|---|
| 💎 Gato Jefe | Ahorrador estratégico | Alto Ahorro + buenas decisiones planificadas |
| 🎮 Gato Gamer | Disfrutón consciente | Balance Ahorro/Bienestar |
| 🔮 Gato Mago | Inversor curioso | Acepta riesgos calculados |
| 💻 Gato Hacker | Detector de fraudes | Alta Defensa en Internet |
| 🤖 Gato Cyborg | Tecnofinanciero | Adopta herramientas digitales |
| 🛹 Gato Skater | Aventurero libre | Gasta para experiencias |
| 🎨 Gato Artista | Soñador visionario | Decisiones creativas |
| 🧛 Gato Vampiro | Acumulador | Maximiza Ahorro a toda costa |
| 👶 Gato Gamin | Aprendiz curioso | Default amable |
| 🦖 Gato Kaiju | Disruptor potente | Decisiones audaces de alto impacto |

**Mecánica de revelación:**
1. Termina la estación 4 → aparece `Sobre epico.png` con animación de brillo.
2. Tap → animación de apertura con partículas.
3. Se revela el cromo con destellos.
4. Tarjeta final: cromo + nombre + 3-4 stats + frase de Michi + botones **Compartir / Reiniciar**.
5. `html2canvas` exporta PNG con la tarjeta para compartir por WhatsApp = motor viral.

## Algoritmo de scoring → cromo

Cada estación devuelve un vector parcial sobre las 4 métricas. Al final se suma y se mapea al cromo dominante con un sistema de pesos:

```ts
type Score = { ahorro: number; bienestar: number; reputacion: number; defensa: number };

function pickCromo(score: Score, profile: PlayerProfile): Cromo {
  // 1. Calcula afinidad con cada cromo (suma ponderada).
  // 2. Devuelve el de mayor afinidad.
  // 3. Si empate cercano: tie-break por edad (Gato Gamin para 8-10, Gato Jefe para 15-18, etc.).
}
```

## Stack técnico

- **Build:** Vite + React + TypeScript
- **Estilos:** TailwindCSS
- **Animaciones:** Framer Motion (swipe, drag&drop, transiciones de pantalla, mapa)
- **Captura imagen:** html2canvas
- **Estado:** useReducer global + Context
- **Persistencia:** localStorage (perfil del jugador + último resultado)
- **Comunicación con parte del compañero:** TBD (ver "Contrato de integración")
- **Deploy:** Vercel
- **Sin backend**

## Estructura de archivos

```
public/
  assets/
    michi/             # sprites del gato (8 PNGs)
    biomas/            # 3 biomas (uno por bucket)
    cromos/            # 10 cromos coleccionables
    productos/         # iconos para Tienda
    sobre.png
    logo/

src/
  components/
    Michi.tsx                # sprite cambiante por estado
    MetricsHUD.tsx           # barras vivas persistentes
    GeneratingScreen.tsx     # ~5 s con animación
    WorldMap.tsx             # mapa con 4 estaciones + Michi caminando
    EnvelopeReveal.tsx
    CromoCard.tsx
    stations/
      CasaStation.tsx        # swipe cartas
      TiendaStation.tsx      # drag & drop
      BancoStation.tsx       # tap rápido (canvas o DOM)
      InternetStation.tsx    # detección phishing
  data/
    casaCards.ts             # 3 cartas × 3 buckets
    productos.ts             # 8-10 productos × bucket con precios
    bancoConfig.ts           # velocidad/proporción por bucket
    mensajes.ts              # 6-8 mensajes × bucket
    cromos.ts                # 10 cromos + plantillas de frase
    michiLines.ts            # diálogos pre/post estación
  hooks/
    useGameState.ts          # reducer global
    usePlayerProfile.ts      # lee profile del compañero
  utils/
    scoring.ts               # cálculo del cromo ganador
    shareCard.ts             # html2canvas + download
  App.tsx
  main.tsx
```

## Recortes deliberados (YAGNI)

- Mi parte **no implementa onboarding** — lo hace el compañero.
- Sin LLM en runtime.
- Sin backend, sin login, sin leaderboard.
- Sin sonido en v1.
- Mapa **top-down 2D simple**, no isométrico.
- Solo español.

## Plan de implementación

| Fase | Mi estimación | Tu ritmo (5×) |
|---|---|---|
| Setup Vite + Tailwind + assets en `public/` | 45 min | 9 min |
| Contrato con compañero (`usePlayerProfile`) | 30 min | 6 min |
| `GeneratingScreen` con mensajes rotativos | 30 min | 6 min |
| `WorldMap` + Michi caminando + transiciones | 1.5 h | 18 min |
| `MetricsHUD` persistente | 30 min | 6 min |
| `CasaStation` (swipe cartas) | 1 h | 12 min |
| `TiendaStation` (drag & drop) | 1.5 h | 18 min |
| `BancoStation` (tap rápido) | 1.5 h | 18 min |
| `InternetStation` (detección) | 1.5 h | 18 min |
| `EnvelopeReveal` + `CromoCard` + html2canvas | 1.5 h | 18 min |
| Contenido (cartas/productos/mensajes/cromos/Michi lines) | 1.5 h | 18 min |
| Pulido + deploy Vercel + demo prep | 2 h | 24 min |
| **Total** | **~14 h** | **~2.75 h** |

## Criterio de éxito

- Una niña de 9 años entiende cada estación sin instrucciones extra.
- Un chico de 17 años no lo siente "infantil" — el contenido y bioma se sienten para él.
- La tarjeta final genera el "¿cuál te tocó?" entre amigos.
- En 5 minutos termina una sesión completa.
