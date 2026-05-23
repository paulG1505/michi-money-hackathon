import { forwardRef } from 'react';
import { FONT, T } from '@shared/ui/tokens';
import type { Cromo } from '@domain/cromo/cromo';
import type { Score } from '@domain/game-state/score';

interface ShareCardProps {
  cromo: Cromo;
  phrase: string;
  score: Score;
  defensa: number;
  playerName: string;
}

interface StatProps {
  icon: string;
  v: number;
  label: string;
}

function Stat({ icon, v, label }: StatProps) {
  return (
    <div style={{ flex: 1, textAlign: 'center' }}>
      <div style={{ fontSize: 18 }}>{icon}</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 20, color: T.ink, marginTop: 2 }}>
        {v}
      </div>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 9,
          color: T.ink2,
          letterSpacing: 0.4,
          marginTop: 2,
        }}
      >
        {label.toUpperCase()}
      </div>
    </div>
  );
}

export const ShareCard = forwardRef<HTMLDivElement, ShareCardProps>(function ShareCard(
  { cromo, phrase, score, defensa, playerName },
  ref,
) {
  return (
    <div
      ref={ref}
      style={{
        width: 480,
        padding: 28,
        background: `linear-gradient(180deg, #FFE8C4 0%, ${T.cream2} 55%, ${cromo.color}33 100%)`,
        fontFamily: FONT,
        boxSizing: 'border-box',
        borderRadius: 24,
        border: `4px solid ${T.ink}`,
        boxShadow: '0 18px 40px rgba(75,40,20,0.25)',
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: 12 }}>
        <div
          style={{
            fontWeight: 800,
            fontSize: 12,
            letterSpacing: 2,
            color: T.ink2,
          }}
        >
          ¡DESBLOQUEASTE UN CROMO!
        </div>
        <div
          style={{
            fontWeight: 900,
            fontSize: 32,
            color: T.ink,
            lineHeight: 1,
            marginTop: 6,
          }}
        >
          {cromo.nombre}
        </div>
        <div
          style={{
            fontWeight: 700,
            fontSize: 14,
            color: T.ink2,
            marginTop: 4,
          }}
        >
          {cromo.etiqueta}
        </div>
      </div>

      <div
        style={{
          width: 240,
          height: 320,
          margin: '0 auto 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <img
          src={cromo.imagen}
          alt={cromo.nombre}
          crossOrigin="anonymous"
          style={{
            maxWidth: '100%',
            maxHeight: '100%',
            objectFit: 'contain',
            filter: 'drop-shadow(0 18px 28px rgba(43,34,48,0.35))',
          }}
        />
      </div>

      <div
        style={{
          background: T.white,
          border: `3px solid ${T.ink}`,
          borderRadius: 18,
          padding: '14px 16px',
          boxShadow: '0 4px 0 rgba(43,34,48,0.12)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
          <Stat icon="💰" v={score.ahorro} label="Ahorro" />
          <Stat icon="😊" v={score.bienestar} label="Bienestar" />
          <Stat icon="⭐" v={score.reputacion} label="Reputación" />
          <Stat icon="🛡️" v={defensa} label="Defensa" />
        </div>
        <div
          style={{
            marginTop: 12,
            padding: '10px 14px',
            background: T.cream,
            borderRadius: 14,
            fontWeight: 800,
            fontSize: 14,
            color: T.ink,
            lineHeight: 1.4,
          }}
        >
          <span style={{ color: T.orangeD }}>Michi:</span> {phrase} Tu superpoder:{' '}
          {cromo.poder}.
        </div>
      </div>

      <div
        style={{
          textAlign: 'center',
          marginTop: 14,
          fontWeight: 800,
          fontSize: 11,
          color: T.ink2,
          letterSpacing: 0.5,
        }}
      >
        🐱 Vida Express · Michi Money — para <span style={{ color: T.orangeD }}>{playerName}</span>
      </div>
    </div>
  );
});
