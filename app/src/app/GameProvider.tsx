import { useCallback, useMemo, useReducer, type ReactNode } from 'react';
import {
  applyDelta,
  clampScore,
  createInitialScore,
  type ScoreDelta,
} from '@domain/game-state/score';
import { STATIONS, type ScreenName, type StationName } from '@domain/game-state/screen';
import { usePlayerProfile } from '@features/onboarding-bridge/use-player-profile';
import { GameContext, type GameState } from './game-context';

type GameAction =
  | { type: 'go-to'; screen: ScreenName }
  | { type: 'apply-delta'; delta: ScoreDelta }
  | { type: 'complete-station'; station: StationName };

function reducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'go-to':
      return { ...state, screen: action.screen };
    case 'apply-delta':
      return { ...state, score: clampScore(applyDelta(state.score, action.delta)) };
    case 'complete-station': {
      const next = new Set(state.completedStations);
      next.add(action.station);
      return { ...state, completedStations: next };
    }
  }
}

export function GameProvider({ children }: { children: ReactNode }) {
  const profile = usePlayerProfile();
  const [state, dispatch] = useReducer(reducer, {
    screen: 'generating',
    score: createInitialScore(),
    completedStations: new Set<StationName>(),
  });

  const goTo = useCallback((screen: ScreenName) => dispatch({ type: 'go-to', screen }), []);
  const apply = useCallback(
    (delta: ScoreDelta) => dispatch({ type: 'apply-delta', delta }),
    [],
  );
  const complete = useCallback(
    (station: StationName) => dispatch({ type: 'complete-station', station }),
    [],
  );
  const nextStation = useCallback((): StationName | null => {
    return STATIONS.find((s) => !state.completedStations.has(s)) ?? null;
  }, [state.completedStations]);

  const value = useMemo(
    () => ({
      state,
      profile,
      goTo,
      applyDelta: apply,
      completeStation: complete,
      nextStation,
    }),
    [state, profile, goTo, apply, complete, nextStation],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}
