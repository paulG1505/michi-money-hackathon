import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SwipeCard } from './SwipeCard';
import { casaCardsFor } from './casa-cards.data';
import { Bioma } from '@shared/ui/Bioma';
import { Michi } from '@shared/ui/Michi';
import { useGameContext } from '@shared/hooks/use-game-context';

export function CasaStation() {
  const { profile, recordDecision, completeStation, goTo } = useGameContext();
  const cards = useMemo(() => casaCardsFor(profile.bucket), [profile.bucket]);
  const [idx, setIdx] = useState(0);
  const [reaccion, setReaccion] = useState<string | null>(null);
  const [mood, setMood] = useState<'profesor' | 'celebra' | 'desagrado' | 'triste' | 'amor'>('profesor');

  function handle(choice: 'si' | 'no') {
    const card = cards[idx]!;
    const op = card.opciones[choice];
    recordDecision({
      cartaId: card.id,
      opcionElegida: choice,
      delta: op.delta,
      cromoAffinity: op.cromoAffinity,
      highlight: card.dilema,
    });
    setReaccion(op.reaccion.replaceAll('{nombre}', profile.nombre));
    setMood(op.michiMood);
    setTimeout(() => {
      setReaccion(null);
      const next = idx + 1;
      if (next >= cards.length) {
        completeStation('station-casa');
        goTo('world-map');
      } else {
        setIdx(next);
      }
    }, 1400);
  }

  const card = cards[idx];
  if (!card) return null;

  return (
    <Bioma bucket={profile.bucket} className="h-full">
      <div className="h-full flex flex-col items-center justify-around p-4">
        <div className="text-xs font-bold text-michi-dark/70">
          Casa · {idx + 1} / {cards.length}
        </div>

        <AnimatePresence mode="wait">
          {!reaccion ? (
            <SwipeCard
              key={card.id}
              dilema={card.dilema}
              labelSi={card.opciones.si.label}
              labelNo={card.opciones.no.label}
              onChoose={handle}
            />
          ) : (
            <motion.div
              key="reaccion"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="panel max-w-sm text-center"
            >
              <p>{reaccion}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <Michi mood={mood} size={120} />
      </div>
    </Bioma>
  );
}
