import { useEffect, useMemo, useRef, useState } from 'react';
import { FONT, T } from '@shared/ui/tokens';
import { CornerMichi, ChunkyButton } from '@shared/ui/primitives';
import { StationHUD } from '@features/metrics-hud/MetricsHUD';
import { useGameContext } from '@shared/hooks/use-game-context';
import { bancoConfigFor } from './banco-config.data';

interface FallingType {
  kind: 'coin' | 'tempt';
  glyph: string;
  delta: number;
}

const FALLING_TYPES: readonly FallingType[] = [
  { kind: 'coin',  glyph: '🪙', delta: +5 },
  { kind: 'coin',  glyph: '🪙', delta: +5 },
  { kind: 'coin',  glyph: '🪙', delta: +5 },
  { kind: 'tempt', glyph: '🍭', delta: -8 },
  { kind: 'tempt', glyph: '🎮', delta: -10 },
  { kind: 'tempt', glyph: '📱', delta: -12 },
];

interface Drop extends FallingType {
  id: number;
  left: number;
  dur: number;
}

interface Floater {
  id: number;
  text: string;
  color: string;
  left: number;
}

export function BancoStation() {
  const { profile, recordDecision, completeStation, goTo } = useGameContext();
  const cfg = useMemo(() => bancoConfigFor(profile.bucket), [profile.bucket]);
  const totalSeconds = Math.round(cfg.duracionMs / 1000);

  const [time, setTime] = useState(totalSeconds);
  const [score, setScore] = useState(0);
  const [drops, setDrops] = useState<Drop[]>([]);
  const [floaters, setFloaters] = useState<Floater[]>([]);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const dropIdRef = useRef(0);
  const floaterIdRef = useRef(0);
  const scoreRef = useRef(0);

  function finalize(finalScore: number) {
    if (finished) return;
    setFinished(true);
    const ahorroDelta = Math.max(0, finalScore);
    const bienestarDelta = finalScore > 50 ? 5 : 0;
    const cromoAffinity: Record<string, number> = {};
    if (finalScore >= 50) cromoAffinity['gato-jefe'] = 2;
    else if (finalScore >= 30) cromoAffinity['gato-vampiro'] = 1;
    else if (finalScore < 10) cromoAffinity['gato-skater'] = 1;
    recordDecision({
      cartaId: `banco-${profile.bucket}`,
      opcionElegida: `score=${finalScore}`,
      delta: { ahorro: ahorroDelta, bienestar: bienestarDelta },
      cromoAffinity,
      highlight: `atrapaste ${finalScore} en monedas`,
    });
    completeStation('station-banco');
    setTimeout(() => goTo('world-map'), 800);
  }

  // Spawn loop
  useEffect(() => {
    if (!started || finished) return;
    const spawn = setInterval(() => {
      const t = FALLING_TYPES[Math.floor(Math.random() * FALLING_TYPES.length)]!;
      const id = ++dropIdRef.current;
      const left = 8 + Math.random() * 78;
      const dur = 2.6 + Math.random() * 1.5;
      setDrops((d) => [...d, { id, ...t, left, dur }]);
      setTimeout(() => setDrops((d) => d.filter((x) => x.id !== id)), dur * 1000 + 200);
    }, cfg.intervaloSpawnMs);
    return () => clearInterval(spawn);
  }, [started, finished, cfg.intervaloSpawnMs]);

  // Timer
  useEffect(() => {
    if (!started || finished) return;
    if (time <= 0) {
      finalize(scoreRef.current);
      return;
    }
    const t = setTimeout(() => setTime((s) => s - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [time, started, finished]);

  function tap(drop: Drop) {
    setDrops((d) => d.filter((x) => x.id !== drop.id));
    scoreRef.current = Math.max(0, scoreRef.current + drop.delta);
    setScore(scoreRef.current);
    const fid = ++floaterIdRef.current;
    setFloaters((f) => [
      ...f,
      {
        id: fid,
        text: `${drop.delta > 0 ? '+' : ''}${drop.delta}`,
        color: drop.delta > 0 ? T.green : T.red,
        left: drop.left,
      },
    ]);
    setTimeout(() => setFloaters((f) => f.filter((x) => x.id !== fid)), 900);
  }

  return (
    <div style={{ position: 'absolute', inset: 0,
      background: 'linear-gradient(180deg, #FFE8C4 0%, #F39B3A 60%, #C04450 100%)',
      overflow: 'hidden',
    }}>
      <StationHUD station="🏦 BANCO" onBack={() => goTo('world-map')} />

      <div style={{ position: 'absolute', top: 175, left: 14, right: 14, display: 'flex', gap: 8 }}>
        <div style={{ flex: 1,
          background: T.white, border: `3px solid ${T.ink}`, borderRadius: 14, padding: '8px 12px',
          boxShadow: '0 3px 0 rgba(43,34,48,0.15)', fontFamily: FONT,
        }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: T.ink2, letterSpacing: 1 }}>AHORRO</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: T.gold }}>+${Math.max(0, score)}</div>
        </div>
        <div style={{ flex: 1,
          background: T.ink, border: `3px solid ${T.ink}`, borderRadius: 14, padding: '8px 12px',
          boxShadow: '0 3px 0 rgba(43,34,48,0.35)', fontFamily: FONT, color: T.white,
        }}>
          <div style={{ fontSize: 11, fontWeight: 800, opacity: 0.7, letterSpacing: 1 }}>TIEMPO</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: time <= 5 ? T.red : T.white }}>{time}s</div>
        </div>
      </div>

      <div style={{ position: 'absolute', top: 250, bottom: 170, left: 0, right: 0 }}>
        {!started ? (
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24,
          }}>
            <div style={{
              fontFamily: FONT, fontWeight: 900, fontSize: 22, color: T.white,
              textAlign: 'center', textShadow: '0 2px 0 rgba(43,34,48,0.4)', lineHeight: 1.2,
            }}>
              Toca solo 🪙<br/>Evita 🍭 🎮 📱
            </div>
            <ChunkyButton onClick={() => setStarted(true)} style={{ fontSize: 22 }}>
              ¡Empezar!
            </ChunkyButton>
          </div>
        ) : (
          drops.map((d) => (
            <div
              key={d.id}
              onPointerDown={(e) => { e.stopPropagation(); tap(d); }}
              style={{
                position: 'absolute', left: `${d.left}%`, top: -60,
                fontSize: 44, cursor: 'pointer', userSelect: 'none',
                animation: `fall ${d.dur}s linear forwards`,
                filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))',
                touchAction: 'none',
              }}
            >
              {d.glyph}
            </div>
          ))
        )}
        {floaters.map((f) => (
          <div key={f.id} style={{
            position: 'absolute', left: `${f.left}%`, bottom: 90,
            color: f.color, fontFamily: FONT, fontWeight: 900, fontSize: 24,
            animation: 'floatUp 0.9s ease-out forwards',
            textShadow: '0 2px 0 rgba(255,255,255,0.8)', pointerEvents: 'none',
          }}>{f.text}</div>
        ))}
      </div>

      <div style={{
        position: 'absolute', bottom: 100, left: '50%', transform: 'translateX(-50%)',
        fontSize: 72, filter: 'drop-shadow(0 8px 12px rgba(0,0,0,0.3))',
      }}>🐷</div>

      <CornerMichi sprite={score > 30 ? 'salto' : 'idle'} side="left" bottom={150} size={72} />
    </div>
  );
}
