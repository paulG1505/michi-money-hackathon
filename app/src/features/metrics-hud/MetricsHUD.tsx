import type { CSSProperties } from 'react';
import { FONT, T, clampN } from '@shared/ui/tokens';
import { useGameContext } from '@shared/hooks/use-game-context';
import type { Score } from '@domain/game-state/score';

interface MetricProps {
  icon: string;
  val: number;
  max: number;
  color: string;
}

export function Metric({ icon, val, max, color }: MetricProps) {
  const pct = clampN((val / max) * 100, 0, 100);
  return (
    <div style={{
      flex: 1,
      background: T.white, border: `2px solid ${T.ink}`, borderRadius: 11,
      padding: '5px 8px', boxShadow: '0 2px 0 rgba(43,34,48,0.10)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 3 }}>
        <span style={{ fontSize: 12 }}>{icon}</span>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 12, color: T.ink }}>{val}</span>
      </div>
      <div style={{ height: 5, background: 'rgba(43,34,48,0.1)', borderRadius: 99, overflow: 'hidden' }}>
        <div style={{
          height: '100%', width: `${pct}%`, background: color, borderRadius: 99,
          transition: 'width 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }} />
      </div>
    </div>
  );
}

export function MetricsRow({ score }: { score: Score }) {
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      <Metric icon="💰" val={score.ahorro}     max={200} color={T.green}  />
      <Metric icon="😊" val={score.bienestar}  max={100} color={T.butter} />
      <Metric icon="⭐" val={score.reputacion} max={100} color={T.sky2}   />
    </div>
  );
}

interface StationHUDProps {
  station: string;
  onBack?: () => void;
  topOffset?: number;
}

export function StationHUD({ station, onBack, topOffset = 50 }: StationHUDProps) {
  const { state, profile } = useGameContext();
  return (
    <div style={{
      position: 'absolute', top: topOffset, left: 14, right: 14, zIndex: 10,
      display: 'flex', flexDirection: 'column', gap: 8,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {onBack && (
          <button onClick={onBack} style={{
            width: 38, height: 38, borderRadius: 12,
            background: T.white, border: `2px solid ${T.ink}`,
            color: T.ink, fontFamily: FONT, fontWeight: 900, fontSize: 18,
            cursor: 'pointer', boxShadow: '0 3px 0 rgba(43,34,48,0.12)',
          }}>←</button>
        )}
        <div style={{
          flex: 1,
          background: T.white, border: `2px solid ${T.ink}`, borderRadius: 12,
          padding: '6px 12px', boxShadow: '0 3px 0 rgba(43,34,48,0.12)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
          fontFamily: FONT, fontWeight: 900, fontSize: 12, color: T.ink,
          whiteSpace: 'nowrap', overflow: 'hidden',
        }}>
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{station}</span>
          <span style={{ color: T.ink2, fontWeight: 800, flexShrink: 0 }}>{profile.nombre} · {profile.edad}</span>
        </div>
      </div>
      <MetricsRow score={state.score} />
    </div>
  );
}

interface MapHUDProps {
  banner: string;
  emoji?: string;
  topOffset?: number;
  style?: CSSProperties;
}

export function MapHUD({ banner, emoji = '🗺️', topOffset = 50, style }: MapHUDProps) {
  const { state, profile } = useGameContext();
  return (
    <div style={{
      position: 'absolute', top: topOffset, left: 14, right: 14,
      display: 'flex', flexDirection: 'column', gap: 8,
      ...style,
    }}>
      <div style={{
        background: 'rgba(255,255,255,0.95)', border: `2px solid ${T.ink}`, borderRadius: 12,
        padding: '6px 12px', boxShadow: '0 3px 0 rgba(43,34,48,0.18)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
        fontFamily: FONT, fontWeight: 900, fontSize: 12, color: T.ink, whiteSpace: 'nowrap',
      }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 16 }}>{emoji}</span> {banner}
        </span>
        <span style={{ color: T.ink2, fontWeight: 800 }}>{profile.nombre} · {profile.edad}</span>
      </div>
      <MetricsRow score={state.score} />
    </div>
  );
}
