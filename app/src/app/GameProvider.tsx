import { useCallback, useMemo, useReducer, type ReactNode } from 'react';
import {
  applyDelta,
  clampScore,
  createInitialScore,
  type ScoreDelta,
} from '@domain/game-state/score';
import type { Decision } from '@domain/game-state/decision';
import { STATIONS, type ScreenName, type StationName } from '@domain/game-state/screen';
import { usePlayerProfile } from '@features/onboarding-bridge/use-player-profile';
import { GameContext, type GameState } from './game-context';

type GameAction =
  | { type: 'go-to'; screen: ScreenName }
  | { type: 'apply-delta'; delta: ScoreDelta }
  | { type: 'record-decision'; decision: Decision }
  | { type: 'complete-station'; station: StationName };

function reducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'go-to':
      return { ...state, screen: action.screen };
    case 'apply-delta':
      return { ...state, score: clampScore(applyDelta(state.score, action.delta)) };
    case 'record-decision':
      return {
        ...state,
        score: clampScore(applyDelta(state.score, action.decision.delta)),
        decisions: [...state.decisions, action.decision],
      };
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
    decisions: [],
  });

  const goTo = useCallback((screen: ScreenName) => dispatch({ type: 'go-to', screen }), []);
  const apply = useCallback(
    (delta: ScoreDelta) => dispatch({ type: 'apply-delta', delta }),
    [],
  );
  const record = useCallback(
    (decision: Decision) => dispatch({ type: 'record-decision', decision }),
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
      recordDecision: record,
      completeStation: complete,
      nextStation,
    }),
    [state, profile, goTo, apply, record, complete, nextStation],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}
