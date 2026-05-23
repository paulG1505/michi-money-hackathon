import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Michi } from '@shared/ui/Michi';
import { Bioma } from '@shared/ui/Bioma';
import { useGameContext } from '@shared/hooks/use-game-context';

const STEP_MS = 1200;

export function GeneratingScreen() {
  const { profile, goTo } = useGameContext();
  const messages = [
    'Analizando tu edad...',
    `Eligiendo dilemas para alguien de ${String(profile.edad)} años...`,
    `Personalizando con tu nombre, ${profile.nombre}...`,
    '¡Listo! Tu aventura está hecha a tu medida.',
  ];
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (step >= messages.length) {
      const t = setTimeout(() => goTo('world-map'), 600);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStep(step + 1), STEP_MS);
    return () => clearTimeout(t);
  }, [step, goTo, messages.length]);

  const current = messages[Math.min(step, messages.length - 1)];

  return (
    <Bioma bucket={profile.bucket} className="h-full">
      <div className="h-full flex flex-col items-center justify-center text-center px-6 gap-6">
        <Michi mood="idle" size={180} floating />
        <AnimatePresence mode="wait">
          <motion.p
            key={step}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35 }}
            className="font-display text-xl text-michi-dark"
          >
            {current}
          </motion.p>
        </AnimatePresence>
        <div className="flex gap-1">
          {[0, 1, 2, 3].map((i) => (
            <motion.span
              key={i}
              className="w-2 h-2 rounded-full bg-michi-orange"
              animate={{ opacity: i <= step ? 1 : 0.3 }}
            />
          ))}
        </div>
      </div>
    </Bioma>
  );
}
