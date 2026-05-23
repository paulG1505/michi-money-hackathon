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
  y: number;
  bornAt: number;
}

export function BancoStation() {
  const { profile, recordDecision, completeStation, goTo } = useGameContext();
  const cfg = useMemo(() => bancoConfigFor(profile.bucket), [profile.bucket]);
  const [items, setItems] = useState<FallingItem[]>([]);
  const [score, setScore] = useState({ monedas: 0, tentaciones: 0, fallos: 0 });
  const [timeLeft, setTimeLeft] = useState(cfg.duracionMs);
  const startRef = useRef<number | null>(null);
  const nextIdRef = useRef(1);
  const scoreRef = useRef({ monedas: 0, tentaciones: 0, fallos: 0 });
  const finishedRef = useRef(false);

  function finish() {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const s = scoreRef.current;
    const ahorro = Math.min(50, s.monedas * 3 - s.fallos * 2);
    const defensa = Math.min(30, s.tentaciones * 3);
    const cromoAffinity: Record<string, number> = {};
    if (ahorro >= 30) cromoAffinity['gato-jefe'] = 2;
    if (defensa >= 20) cromoAffinity['gato-vampiro'] = 2;
    if (s.fallos >= 5) cromoAffinity['gato-skater'] = 1;
    recordDecision({
      cartaId: `banco-${profile.bucket}`,
      opcionElegida: `monedas=${s.monedas},tentaciones=${s.tentaciones},fallos=${s.fallos}`,
      delta: { ahorro, defensa, bienestar: s.tentaciones * 1 },
      cromoAffinity,
      highlight: `atrapaste ${s.monedas} monedas`,
    });
    completeStation('station-banco');
    goTo('world-map');
  }

  // Spawner
  useEffect(() => {
    const interval = setInterval(() => {
      const isCoin = Math.random() > cfg.proporcionTentacion;
      const emoji = isCoin ? '🪙' : TENTACIONES[Math.floor(Math.random() * TENTACIONES.length)]!;
      setItems((curr) => [
        ...curr,
        {
          id: nextIdRef.current++,
          kind: isCoin ? 'moneda' : 'tentacion',
          emoji,
          x: Math.random() * 80 + 10,
          y: 0,
          bornAt: performance.now(),
        },
      ]);
    }, cfg.intervaloSpawnMs);
    return () => clearInterval(interval);
  }, [cfg]);

  // Animation loop
  useEffect(() => {
    startRef.current = performance.now();
    let rafId = 0;
    function loop() {
      const now = performance.now();
      const start = startRef.current ?? now;
      const remaining = Math.max(0, cfg.duracionMs - (now - start));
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
            next.push({ ...it, y });
          }
        }
        if (missed > 0) {
          scoreRef.current = { ...scoreRef.current, fallos: scoreRef.current.fallos + missed };
          setScore(scoreRef.current);
        }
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
    scoreRef.current =
      it.kind === 'moneda'
        ? { ...scoreRef.current, monedas: scoreRef.current.monedas + 1 }
        : { ...scoreRef.current, tentaciones: scoreRef.current.tentaciones + 1 };
    setScore(scoreRef.current);
  }

  return (
    <Bioma bucket={profile.bucket} className="h-full">
      <div className="relative h-full">
        <div className="absolute top-2 left-0 right-0 flex justify-around text-xs font-bold z-10">
          <span>🪙 {score.monedas}</span>
          <span>🚫 {score.tentaciones}</span>
          <span>⏱ {Math.ceil(timeLeft / 1000)}s</span>
        </div>
        {items.map((it) => (
          <button
            key={it.id}
            onClick={() => tap(it)}
            className="absolute text-3xl"
            style={{ left: `${it.x}%`, top: `${it.y}px` }}
          >
            {it.emoji}
          </button>
        ))}
        <div className="absolute bottom-0 left-0 right-0 flex items-end justify-center pb-2">
          <span className="text-5xl">🏦</span>
        </div>
        <div className="absolute bottom-2 right-2"><Michi mood="profesor" size={60} /></div>
      </div>
    </Bioma>
  );
}
