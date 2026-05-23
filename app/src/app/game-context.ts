import { createContext } from 'react';
import type { Score, ScoreDelta } from '@domain/game-state/score';
import type { ScreenName, StationName } from '@domain/game-state/screen';
import type { ResolvedProfile } from '@domain/player-profile/player-profile';

export interface GameState {
  screen: ScreenName;
  score: Score;
  completedStations: ReadonlySet<StationName>;
}

export interface GameContextValue {
  state: GameState;
  profile: ResolvedProfile;
  goTo: (screen: ScreenName) => void;
  applyDelta: (delta: ScoreDelta) => void;
  completeStation: (station: StationName) => void;
  nextStation: () => StationName | null;
}

export const GameContext = createContext<GameContextValue | null>(null);
