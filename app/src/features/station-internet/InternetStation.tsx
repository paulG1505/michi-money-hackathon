import { useGameContext } from '@shared/hooks/use-game-context';

export function InternetStation() {
  const { goTo, completeStation, applyDelta } = useGameContext();
  return (
    <div className="h-full flex flex-col items-center justify-center gap-6 p-6">
      <h2 className="font-display text-3xl">📱 Internet</h2>
      <p className="text-michi-dark/70">Stub — el plan 3 implementa la mecánica.</p>
      <button
        className="btn-primary"
        onClick={() => {
          applyDelta({ defensa: 15, reputacion: 5 });
          completeStation('station-internet');
          goTo('world-map');
        }}
      >
        Terminar y volver al mapa
      </button>
    </div>
  );
}
