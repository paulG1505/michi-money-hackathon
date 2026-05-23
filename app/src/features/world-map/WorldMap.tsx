import { FONT, T } from '@shared/ui/tokens';
import { ChunkyButton } from '@shared/ui/primitives';
import { MapHUD } from '@features/metrics-hud/MetricsHUD';
import { CityscapeBioma } from './CityscapeBioma';
import { useGameContext } from '@shared/hooks/use-game-context';
import { STATIONS, type StationName } from '@domain/game-state/screen';

interface StationMeta {
  label: string;
  emoji: string;
  x: number;
  y: number;
  color: string;
}

const META: Record<StationName, StationMeta> = {
  'station-casa':     { label: 'CASA',     emoji: '🏠', x: 20, y: 38, color: T.orange },
  'station-tienda':   { label: 'TIENDA',   emoji: '🛒', x: 70, y: 32, color: T.green },
  'station-banco':    { label: 'BANCO',    emoji: '🏦', x: 28, y: 70, color: T.gold },
  'station-internet': { label: 'INTERNET', emoji: '📱', x: 75, y: 68, color: T.purple },
};

export function WorldMap() {
  const { state, goTo } = useGameContext();
  const allDone = STATIONS.every((s) => state.completedStations.has(s));
  const completedCount = STATIONS.filter((s) => state.completedStations.has(s)).length;

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <CityscapeBioma />

      <MapHUD banner="MUNDO EDIFICIOS" />

      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        <path
          d="M 78 320 Q 200 280 273 270 Q 280 400 290 540 Q 200 580 109 555 Q 90 440 78 320 Z"
          fill="none"
          stroke="#FFF"
          strokeWidth="3"
          strokeDasharray="6 8"
          opacity="0.55"
        />
      </svg>

      {STATIONS.map((s, i) => {
        const m = META[s];
        const done = state.completedStations.has(s);
        return (
          <button
            key={s}
            onClick={() => goTo(s)}
            style={{
              position: 'absolute',
              left: `${m.x}%`,
              top: `${m.y}%`,
              transform: 'translate(-50%, -50%)',
              width: 86, height: 86, borderRadius: '50%',
              background: done ? 'rgba(63,190,122,0.95)' : m.color,
              border: `4px solid ${T.ink}`,
              color: T.white,
              fontFamily: FONT, fontWeight: 900,
              cursor: 'pointer',
              boxShadow: `0 6px 0 ${T.ink}, 0 14px 24px rgba(0,0,0,0.3)`,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              animation: !done ? `stationPulse 2s ease-in-out ${i * 0.3}s infinite` : 'none',
            }}
          >
            <span style={{ fontSize: 34, lineHeight: 1 }}>{done ? '✓' : m.emoji}</span>
            <span style={{ fontSize: 11, marginTop: 2, letterSpacing: 0.5 }}>{m.label}</span>
          </button>
        );
      })}

      <div style={{
        position: 'absolute', left: '50%', top: '54%',
        transform: 'translate(-50%, -50%)',
        width: 78, height: 78, zIndex: 4,
        animation: 'floatY 3s ease-in-out infinite',
      }}>
        <img src="/assets/michi/idle.png" alt="" style={{
          width: '100%', height: '100%', objectFit: 'contain',
          filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.35))',
        }}/>
      </div>

      <div style={{ position: 'absolute', bottom: 90, left: 20, right: 20 }}>
        {!allDone ? (
          <div style={{
            background: 'rgba(255,255,255,0.95)', border: `2px solid ${T.ink}`,
            borderRadius: 16, padding: '12px 16px',
            boxShadow: '0 4px 0 rgba(43,34,48,0.18)',
            fontFamily: FONT, color: T.ink, textAlign: 'center',
          }}>
            <div style={{ fontWeight: 900, fontSize: 15 }}>Visita las 4 estaciones</div>
            <div style={{ fontWeight: 700, fontSize: 13, color: T.ink2, marginTop: 2 }}>
              {completedCount}/4 completadas — toca un punto
            </div>
          </div>
        ) : (
          <ChunkyButton full onClick={() => goTo('cierre')} style={{ animation: 'pulseBtn 1.4s ease-in-out infinite' }}>
            🎁 Abrir tu sobre épico
          </ChunkyButton>
        )}
      </div>
    </div>
  );
}
