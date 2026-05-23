import { useGameContext } from '@shared/hooks/use-game-context';

export function EnvelopeReveal() {
  const { goTo } = useGameContext();
  return (
    <div className="h-full flex flex-col items-center justify-center gap-6">
      <img src="/assets/sobre.png" alt="Sobre épico" className="w-48 animate-floaty" />
      <button className="btn-primary" onClick={() => goTo('cromo-card')}>
        Abrir sobre
      </button>
    </div>
  );
}
