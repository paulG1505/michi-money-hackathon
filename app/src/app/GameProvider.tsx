import { useCallback, useMemo, useReducer, type ReactNode } from 'react';
import {
  applyDelta,
  clampScore,
  createInitialScore,
  type ScoreDelta,
} from '@domain/game-state/score';
import type { Decision } from '@domain/game-state/decision';
import { STATIONS, type ScreenName, type StationName } from '@domain/game-state/screen';
import type { PlayerProfile } from '@domain/player-profile/player-profile';
import { getAgeBucket } from '@domain/player-profile/age-bucket';
import { GameContext, type GameState } from './game-context';

type GameAction =
  | { type: 'go-to'; screen: ScreenName }
  | { type: 'set-profile'; profile: PlayerProfile }
  | { type: 'apply-delta'; delta: ScoreDelta }
  | { type: 'record-decision'; decision: Decision }
  | { type: 'complete-station'; station: StationName };

const EMPTY_PROFILE: PlayerProfile = { nombre: '', edad: 12, genero: 'M' };

const INITIAL_STATE: GameState = {
  screen: 'onboarding-name',
  profile: EMPTY_PROFILE,
  score: createInitialScore(),
  completedStations: new Set<StationName>(),
  decisions: [],
};

function reducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'go-to':
      return { ...state, screen: action.screen };
    case 'set-profile':
      return { ...state, profile: action.profile };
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
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);

  const goTo = useCallback((screen: ScreenName) => dispatch({ type: 'go-to', screen }), []);
  const setProfile = useCallback(
    (profile: PlayerProfile) => dispatch({ type: 'set-profile', profile }),
    [],
  );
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

  const resolvedProfile = useMemo(
    () => ({
      ...state.profile,
      bucket: getAgeBucket(state.profile.edad),
    }),
    [state.profile],
  );

  const value = useMemo(
    () => ({
      state,
      profile: resolvedProfile,
      goTo,
      setProfile,
      applyDelta: apply,
      recordDecision: record,
      completeStation: complete,
      nextStation,
    }),
    [state, resolvedProfile, goTo, setProfile, apply, record, complete, nextStation],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}
