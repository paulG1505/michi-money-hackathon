import { motion } from 'framer-motion';
import { Bioma } from '@shared/ui/Bioma';
import { Michi } from '@shared/ui/Michi';
import { useGameContext } from '@shared/hooks/use-game-context';
import { STATIONS, type StationName } from '@domain/game-state/screen';

const STATION_META: Record<
  StationName,
  { label: string; emoji: string; x: string; y: string }
> = {
  'station-casa': { label: 'Casa', emoji: '🏠', x: '20%', y: '30%' },
  'station-tienda': { label: 'Tienda', emoji: '🛒', x: '70%', y: '30%' },
  'station-banco': { label: 'Banco', emoji: '🏦', x: '20%', y: '70%' },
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
            animate={{
              left: STATION_META[next].x,
              top: `calc(${STATION_META[next].y} - 60px)`,
            }}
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
