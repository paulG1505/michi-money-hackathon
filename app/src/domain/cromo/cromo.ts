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
  readonly etiqueta: string;
  readonly poder: string;
  readonly color: string;
  readonly imagen: string;
  readonly fraseTemplate: string;
}

export const CROMOS: Readonly<Record<CromoId, Cromo>> = {
  'gato-gamer':   { id: 'gato-gamer',   nombre: 'GATO GAMER',    etiqueta: 'Disfrutón consciente', poder: 'equilibras gozar y ahorrar',     color: '#8E78D6', imagen: '/assets/cromos/cromo-1.png',  fraseTemplate: '{nombre}, gastaste con cabeza y disfrutaste con corazón. Eres GATO GAMER 🎮.' },
  'gato-mago':    { id: 'gato-mago',    nombre: 'GATO MAGO',     etiqueta: 'Inversor curioso',     poder: 'transformas decisiones en valor',color: '#7CB7E8', imagen: '/assets/cromos/cromo-2.png',  fraseTemplate: '{nombre}, cuando {highlight}, mostraste el instinto del GATO MAGO 🔮.' },
  'gato-kaiju':   { id: 'gato-kaiju',   nombre: 'GATO KAIJU',    etiqueta: 'Disruptor potente',    poder: 'rompes esquemas con tu energía', color: '#EE5C66', imagen: '/assets/cromos/cromo-3.png',  fraseTemplate: '{nombre}, eres audaz como un GATO KAIJU 🦖 — {highlight}.' },
  'gato-gamin':   { id: 'gato-gamin',   nombre: 'GATO GAMIN',    etiqueta: 'Aprendiz curioso',     poder: 'creces cada día más sabio',      color: '#FFD884', imagen: '/assets/cromos/cromo-4.png',  fraseTemplate: '{nombre}, estás aprendiendo — eres un GATO GAMIN 👶 que crece rápido.' },
  'gato-vampiro': { id: 'gato-vampiro', nombre: 'GATO VAMPIRO',  etiqueta: 'Acumulador nocturno',  poder: 'cuidas cada moneda con disciplina', color: '#3B3666', imagen: '/assets/cromos/cromo-5.png', fraseTemplate: '{nombre}, guardas cada moneda como un GATO VAMPIRO 🧛.' },
  'gato-hacker':  { id: 'gato-hacker',  nombre: 'GATO HACKER',   etiqueta: 'Detector de fraudes',  poder: 'ves trampas que otros no ven',   color: '#3FBE7A', imagen: '/assets/cromos/cromo-6.png',  fraseTemplate: '{nombre}, cuando {highlight}, mostraste el instinto de un GATO HACKER 💻.' },
  'gato-cyborg':  { id: 'gato-cyborg',  nombre: 'GATO CYBORG',   etiqueta: 'Tecnofinanciero',      poder: 'fusionas tecnología y dinero',   color: '#2A6DA8', imagen: '/assets/cromos/cromo-7.png',  fraseTemplate: '{nombre}, dominas la tecnología y el dinero como un GATO CYBORG 🤖.' },
  'gato-skater':  { id: 'gato-skater',  nombre: 'GATO SKATER',   etiqueta: 'Aventurero libre',     poder: 'vives la vida sin miedo',        color: '#F39B3A', imagen: '/assets/cromos/cromo-8.png',  fraseTemplate: '{nombre}, vives la vida sin miedo — eres un GATO SKATER 🛹.' },
  'gato-artista': { id: 'gato-artista', nombre: 'GATO ARTISTA',  etiqueta: 'Soñador visionario',   poder: 'ves oportunidades únicas',       color: '#F5C341', imagen: '/assets/cromos/cromo-9.png',  fraseTemplate: '{nombre}, ves oportunidades donde otros no — eres un GATO ARTISTA 🎨.' },
  'gato-jefe':    { id: 'gato-jefe',    nombre: 'GATO JEFE',     etiqueta: 'Ahorrador estratégico',poder: 'construyes tu imperio paso a paso', color: '#FFD884', imagen: '/assets/cromos/cromo-10.png', fraseTemplate: '{nombre}, cada moneda contada te llevó al lugar correcto. Eres GATO JEFE 💎.' },
} as const;
