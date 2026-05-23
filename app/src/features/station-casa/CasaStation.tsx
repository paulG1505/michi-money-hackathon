import { useGameContext } from '@shared/hooks/use-game-context';

export function CasaStation() {
  const { goTo, completeStation, applyDelta } = useGameContext();
  return (
    <div className="h-full flex flex-col items-center justify-center gap-6 p-6">
      <h2 className="font-display text-3xl">🏠 Casa</h2>
      <p className="text-michi-dark/70">Stub — el plan 3 implementa la mecánica.</p>
      <button
        className="btn-primary"
        onClick={() => {
          applyDelta({ ahorro: 10, bienestar: 5 });
          completeStation('station-casa');
          goTo('world-map');
        }}
      >
        Terminar y volver al mapa
      </button>
    </div>
  );
}
