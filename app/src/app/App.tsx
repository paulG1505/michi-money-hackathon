import type { ComponentType } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GameProvider } from './GameProvider';
import { useGameContext } from '@shared/hooks/use-game-context';
import { NameScreen } from '@features/onboarding-bridge/NameScreen';
import { MetaScreen } from '@features/onboarding-bridge/MetaScreen';
import { GeneratingScreen } from '@features/generating-screen/GeneratingScreen';
import { WorldMap } from '@features/world-map/WorldMap';
import { CasaStation } from '@features/station-casa/CasaStation';
import { TiendaStation } from '@features/station-tienda/TiendaStation';
import { BancoStation } from '@features/station-banco/BancoStation';
import { InternetStation } from '@features/station-internet/InternetStation';
import { Cierre } from '@features/cierre/Cierre';
import type { ScreenName } from '@domain/game-state/screen';

const SCREENS: Record<ScreenName, ComponentType> = {
  'onboarding-name': NameScreen,
  'onboarding-meta': MetaScreen,
  generating: GeneratingScreen,
  'world-map': WorldMap,
  'station-casa': CasaStation,
  'station-tienda': TiendaStation,
  'station-banco': BancoStation,
  'station-internet': InternetStation,
  cierre: Cierre,
};

function Shell() {
  const { state } = useGameContext();
  const Screen = SCREENS[state.screen];

  return (
    <div className="phone-stage">
      <div className="phone-frame-wrap">
        <div className="phone-frame">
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
