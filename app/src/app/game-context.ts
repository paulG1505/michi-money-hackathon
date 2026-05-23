import { createContext } from 'react';
import type { Score, ScoreDelta } from '@domain/game-state/score';
import type { Decision } from '@domain/game-state/decision';
import type { ScreenName, StationName } from '@domain/game-state/screen';
import type { PlayerProfile, ResolvedProfile } from '@domain/player-profile/player-profile';

export interface GameState {
  screen: ScreenName;
  profile: PlayerProfile;
  score: Score;
  completedStations: ReadonlySet<StationName>;
  decisions: readonly Decision[];
}

export interface GameContextValue {
  state: GameState;
  profile: ResolvedProfile;
  goTo: (screen: ScreenName) => void;
  setProfile: (profile: PlayerProfile) => void;
  applyDelta: (delta: ScoreDelta) => void;
  recordDecision: (decision: Decision) => void;
  completeStation: (station: StationName) => void;
  nextStation: () => StationName | null;
}

export const GameContext = createContext<GameContextValue | null>(null);
