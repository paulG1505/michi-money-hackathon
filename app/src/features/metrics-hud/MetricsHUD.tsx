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
