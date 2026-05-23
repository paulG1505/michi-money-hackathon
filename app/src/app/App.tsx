import type { ComponentType } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GameProvider } from './GameProvider';
import { useGameContext } from '@shared/hooks/use-game-context';
import { MetricsHUD } from '@features/metrics-hud/MetricsHUD';
import { GeneratingScreen } from '@features/generating-screen/GeneratingScreen';
import { WorldMap } from '@features/world-map/WorldMap';
import { CasaStation } from '@features/station-casa/CasaStation';
import { TiendaStation } from '@features/station-tienda/TiendaStation';
import { BancoStation } from '@features/station-banco/BancoStation';
import { InternetStation } from '@features/station-internet/InternetStation';
import { EnvelopeReveal } from '@features/envelope-reveal/EnvelopeReveal';
import { CromoCard } from '@features/cromo-card/CromoCard';
import type { ScreenName } from '@domain/game-state/screen';

const SCREENS: Record<ScreenName, ComponentType> = {
  generating: GeneratingScreen,
  'world-map': WorldMap,
  'station-casa': CasaStation,
  'station-tienda': TiendaStation,
  'station-banco': BancoStation,
  'station-internet': InternetStation,
  'envelope-reveal': EnvelopeReveal,
  'cromo-card': CromoCard,
};

const SHOW_HUD: Partial<Record<ScreenName, boolean>> = {
  'world-map': true,
  'station-casa': true,
  'station-tienda': true,
  'station-banco': true,
  'station-internet': true,
};

function Shell() {
  const { state } = useGameContext();
  const Screen = SCREENS[state.screen];
  const showHud = SHOW_HUD[state.screen] ?? false;

  return (
    <div className="h-screen flex flex-col">
      {showHud && <MetricsHUD />}
      <div className="flex-1 relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={state.screen}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0"
          >
            <Screen />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <GameProvider>
      <Shell />
    </GameProvider>
  );
}
