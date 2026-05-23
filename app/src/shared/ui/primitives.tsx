import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { FONT, T } from './tokens';

interface SpeechBubbleProps {
  children: ReactNode;
  tail?: 'bottom-left' | 'bottom-right' | 'top-right';
  style?: CSSProperties;
}

export function SpeechBubble({ children, tail = 'bottom-left', style }: SpeechBubbleProps) {
  const tailPos: Record<string, CSSProperties & { rotate: string }> = {
    'bottom-left':  { left: 28,  bottom: -10, rotate: '45deg' },
    'bottom-right': { right: 28, bottom: -10, rotate: '45deg' },
    'top-right':    { right: 28, top: -10,    rotate: '225deg' },
  };
  const t = tailPos[tail]!;
  const { rotate, ...pos } = t;
  return (
    <div style={{
      position: 'relative', background: T.white,
      border: `3px solid ${T.ink}`, borderRadius: 20,
      padding: '12px 16px',
      boxShadow: '0 5px 0 rgba(43,34,48,0.12)',
      fontFamily: FONT, fontWeight: 800, color: T.ink, fontSize: 15, lineHeight: 1.25,
      ...style,
    }}>
      {children}
      <div style={{
        position: 'absolute', width: 16, height: 16,
        background: T.white, border: `3px solid ${T.ink}`,
        borderTop: 'none', borderLeft: 'none',
        transform: `rotate(${rotate})`,
        ...pos,
      }} />
    </div>
  );
}

interface ChunkyButtonProps {
  children: ReactNode;
  onClick?: () => void;
  color?: string;
  dark?: string;
  full?: boolean;
  disabled?: boolean;
  style?: CSSProperties;
}

export function ChunkyButton({
  children,
  onClick,
  color = T.orange,
  dark = T.orangeD,
  full,
  disabled,
  style,
}: ChunkyButtonProps) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      style={{
        width: full ? '100%' : undefined,
        background: color,
        color: T.white,
        border: 'none',
        borderRadius: 18,
        padding: '14px 20px',
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 18,
        letterSpacing: 0.2,
        boxShadow: disabled ? 'none' : `0 5px 0 ${dark}`,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.45 : 1,
        transition: 'transform 80ms',
        ...style,
      }}
    >
      {children}
    </button>
  );
}

const DOT_SEED: ReadonlyArray<readonly [number, number, number, string]> = [
  [12, 15, 4, '#F3A33D'],
  [88, 8, 3, '#7CB7E8'],
  [78, 22, 5, '#FFD884'],
  [20, 35, 3, '#7CB7E8'],
  [92, 40, 4, '#F3A33D'],
  [8, 60, 3, '#FFD884'],
  [85, 72, 4, '#F3A33D'],
  [15, 85, 5, '#7CB7E8'],
  [72, 92, 3, '#FFD884'],
  [40, 5, 3, '#F3A33D'],
  [55, 18, 3, '#7CB7E8'],
];

export function Dots({ density = 11 }: { density?: number }) {
  const dots = useMemo(() => DOT_SEED.slice(0, density), [density]);
  return (
    <>
      {dots.map(([x, y, r, c], i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: `${x}%`,
            top: `${y}%`,
            width: r * 2,
            height: r * 2,
            borderRadius: '50%',
            background: c,
            opacity: 0.55,
          }}
        />
      ))}
    </>
  );
}

interface SparkleItem {
  l: number;
  t: number;
  d: number;
  s: number;
  r: number;
}

export function Sparkles({ count = 18 }: { count?: number }) {
  const [items] = useState<readonly SparkleItem[]>(() =>
    Array.from({ length: count }, () => ({
      l: Math.random() * 100,
      t: Math.random() * 100,
      d: Math.random() * 3,
      s: 6 + Math.random() * 10,
      r: Math.random() * 360,
    })),
  );
  return (
    <>
      {items.map((it, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: `${it.l}%`,
            top: `${it.t}%`,
            width: it.s,
            height: it.s,
            background: T.white,
            clipPath:
              'polygon(50% 0%, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0% 50%, 40% 40%)',
            transform: `rotate(${it.r}deg)`,
            animation: `twinkle 2.4s ease-in-out ${it.d}s infinite`,
            opacity: 0,
          }}
        />
      ))}
    </>
  );
}

const MICHI_SRC = {
  idle:      '/assets/michi/idle.png',
  salto:     '/assets/michi/celebra-pie.png',
  profesor:  '/assets/michi/profesor.png',
  desagrado: '/assets/michi/desagrado.png',
  celebra:   '/assets/michi/celebra.png',
  triste:    '/assets/michi/triste.png',
  amor:      '/assets/michi/amor.png',
} as const;

export type MichiSprite = keyof typeof MICHI_SRC;

interface CornerMichiProps {
  sprite?: MichiSprite;
  bubble?: string | null;
  side?: 'left' | 'right';
  bottom?: number;
  size?: number;
}

export function CornerMichi({
  sprite = 'idle',
  bubble,
  side = 'right',
  bottom = 150,
  size = 88,
}: CornerMichiProps) {
  const src = MICHI_SRC[sprite];
  return (
    <div
      style={{
        position: 'absolute',
        bottom,
        [side]: -6,
        zIndex: 5,
        width: size,
        height: size,
        pointerEvents: 'none',
      }}
    >
      {bubble && (
        <div
          style={{
            position: 'absolute',
            bottom: size - 8,
            [side === 'right' ? 'right' : 'left']: size - 24,
            width: 180,
            maxWidth: 220,
            animation: 'cardIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
            pointerEvents: 'none',
          }}
        >
          <SpeechBubble tail={side === 'right' ? 'bottom-right' : 'bottom-left'}>{bubble}</SpeechBubble>
        </div>
      )}
      <img
        src={src}
        alt=""
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          animation: 'floatY 3s ease-in-out infinite',
          filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.2))',
        }}
      />
    </div>
  );
}
