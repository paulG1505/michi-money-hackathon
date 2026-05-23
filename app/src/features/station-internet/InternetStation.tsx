import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bioma } from '@shared/ui/Bioma';
import { Michi } from '@shared/ui/Michi';
import { useGameContext } from '@shared/hooks/use-game-context';
import { mensajesFor, type Veredicto } from './mensajes.data';

export function InternetStation() {
  const { profile, recordDecision, completeStation, goTo } = useGameContext();
  const lista = useMemo(() => mensajesFor(profile.bucket), [profile.bucket]);
  const [i, setI] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [score, setScore] = useState({ correctos: 0, errores: 0 });

  function finish(correctos: number, errores: number) {
    const defensa = Math.min(50, correctos * 10 - errores * 5);
    const cromoAffinity: Record<string, number> = {};
    if (correctos === lista.length) cromoAffinity['gato-hacker'] = 4;
    else if (correctos >= lista.length - 1) cromoAffinity['gato-hacker'] = 2;
    if (errores >= 3) cromoAffinity['gato-gamin'] = 1;
    recordDecision({
      cartaId: `internet-${profile.bucket}`,
      opcionElegida: `correctos=${correctos},errores=${errores}`,
      delta: { defensa, reputacion: correctos * 2 },
      cromoAffinity,
      highlight: errores === 0 ? 'detectaste todas las trampas' : `detectaste ${correctos} de ${lista.length}`,
    });
    completeStation('station-internet');
    goTo('world-map');
  }

  function decidir(v: Veredicto) {
    const m = lista[i]!;
    const acierto = v === m.correcto;
    const nextCorrectos = acierto ? score.correctos + 1 : score.correctos;
    const nextErrores = acierto ? score.errores : score.errores + 1;
    setScore({ correctos: nextCorrectos, errores: nextErrores });
    setFeedback(acierto ? `✅ ${m.explicacion}` : `❌ ${m.explicacion}`);
    setTimeout(() => {
      setFeedback(null);
      if (i + 1 >= lista.length) finish(nextCorrectos, nextErrores);
      else setI(i + 1);
    }, 1500);
  }

  const m = lista[i];
  if (!m) return null;

  return (
    <Bioma bucket={profile.bucket} className="h-full">
      <div className="h-full flex flex-col p-4 gap-3">
        <div className="text-xs font-bold text-michi-dark/70">Bandeja · {i + 1} / {lista.length}</div>

        <AnimatePresence mode="wait">
          {feedback ? (
            <motion.div key="fb" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="panel">
              <p>{feedback}</p>
            </motion.div>
          ) : (
            <motion.div key={m.id} initial={{ x: 100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="panel">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{m.avatar}</span>
                <span className="font-bold">{m.remitente}</span>
              </div>
              <p>{m.texto}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-3 gap-2">
          <button onClick={() => decidir('confiar')} disabled={!!feedback} className="panel py-3 disabled:opacity-50">✅<br/><span className="text-xs">Confiar</span></button>
          <button onClick={() => decidir('bloquear')} disabled={!!feedback} className="panel py-3 disabled:opacity-50">🚫<br/><span className="text-xs">Bloquear</span></button>
          <button onClick={() => decidir('verificar')} disabled={!!feedback} className="panel py-3 disabled:opacity-50">👀<br/><span className="text-xs">Verificar</span></button>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span>✅ {score.correctos}</span>
          <Michi mood="profesor" size={50} />
          <span>❌ {score.errores}</span>
        </div>
      </div>
    </Bioma>
  );
}
