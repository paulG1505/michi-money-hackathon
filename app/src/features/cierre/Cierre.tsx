import { useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FONT, T } from '@shared/ui/tokens';
import { Dots, Sparkles, ChunkyButton } from '@shared/ui/primitives';
import { useGameContext } from '@shared/hooks/use-game-context';
import { pickCromo } from '@domain/cromo/pick-cromo';
import { composeMichiPhrase } from '@domain/cromo/compose-phrase';
import { downloadCardAsPng } from './share-card';
import { ShareCard } from './ShareCard';

type Stage = 'sobre' | 'revealing' | 'cromo';

interface StatProps {
  icon: string;
  v: number;
  label: string;
}

function Stat({ icon, v, label }: StatProps) {
  return (
    <div style={{ flex: 1, textAlign: 'center' }}>
      <div style={{ fontSize: 18 }}>{icon}</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 18, color: T.ink, marginTop: 1 }}>{v}</div>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 9, color: T.ink2, letterSpacing: 0.4, marginTop: 1 }}>
        {label.toUpperCase()}
      </div>
    </div>
  );
}

export function Cierre() {
  const { profile, state } = useGameContext();
  const [stage, setStage] = useState<Stage>('sobre');
  const cardRef = useRef<HTMLDivElement>(null);

  const pick = useMemo(() => pickCromo(state.decisions, profile), [state.decisions, profile]);
  const phrase = useMemo(
    () => composeMichiPhrase(pick.cromo, profile.nombre, pick.highlight),
    [pick, profile.nombre],
  );
  const defensa =
    state.score.defensa > 0
      ? state.score.defensa
      : Math.round((state.score.reputacion + state.score.ahorro / 2) / 1.5);

  function open() {
    if (stage !== 'sobre') return;
    setStage('revealing');
    setTimeout(() => setStage('cromo'), 800);
  }

  async function compartir() {
    if (!cardRef.current) return;
    await downloadCardAsPng(cardRef.current, `michi-${pick.id}-${profile.nombre}.png`);
  }

  function reiniciar() {
    localStorage.removeItem('michimoney:profile');
    window.location.reload();
  }

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      {stage !== 'cromo' ? (
        <div style={{ position: 'absolute', inset: 0,
          background: `radial-gradient(120% 60% at 50% 0%, ${T.butter} 0%, ${T.cream2} 35%, ${T.cream} 80%)`,
        }}><Dots /></div>
      ) : (
        <div style={{ position: 'absolute', inset: 0,
          background: `radial-gradient(circle at 50% 35%, ${pick.cromo.color}66 0%, ${T.cream2} 50%, ${T.cream} 100%)`,
        }}>
          <div style={{
            position: 'absolute', top: '32%', left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 600, height: 600,
            background: `conic-gradient(${pick.cromo.color}55, transparent 30deg, ${pick.cromo.color}55 60deg, transparent 90deg, ${pick.cromo.color}55 120deg, transparent 150deg, ${pick.cromo.color}55 180deg, transparent 210deg, ${pick.cromo.color}55 240deg, transparent 270deg, ${pick.cromo.color}55 300deg, transparent 330deg, ${pick.cromo.color}55 360deg)`,
            animation: 'spinSlow 18s linear infinite',
            opacity: 0.55,
          }}/>
          <Dots />
        </div>
      )}

      {stage === 'sobre' && (
        <div style={{
          position: 'absolute', top: 80, left: 28, right: 28, textAlign: 'center',
          animation: 'cardIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 26, color: T.ink, lineHeight: 1.15 }}>
            ¡Tu sobre está listo,<br/>
            <span style={{ color: T.orangeD }}>{profile.nombre}</span>! 🎁
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 14, color: T.ink2, marginTop: 8 }}>
            Toca el sobre para abrirlo
          </div>
        </div>
      )}

      {stage !== 'cromo' && (
        <button
          type="button"
          onClick={open}
          disabled={stage !== 'sobre'}
          aria-label="Abrir sobre con tu cromo"
          style={{
            position: 'absolute', top: '42%', left: '50%',
            transform: `translate(-50%, -50%) ${stage === 'revealing' ? 'scale(1.4)' : 'scale(1)'}`,
            width: 220, height: 220,
            background: 'transparent', border: 'none', padding: 0,
            cursor: stage === 'sobre' ? 'pointer' : 'default',
            animation: stage === 'sobre' ? 'wobble 2.5s ease-in-out infinite' : 'none',
            transition: 'transform 0.7s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.4s',
            opacity: stage === 'revealing' ? 0 : 1,
          }}
        >
          <div style={{
            position: 'absolute', inset: -40,
            background: `radial-gradient(circle, ${T.butter}aa 0%, transparent 70%)`,
            animation: 'pulse 1.5s ease-in-out infinite', filter: 'blur(8px)',
          }}/>
          <Sparkles count={10}/>
          <img src="/assets/sobre.png" alt="" style={{
            position: 'relative', width: '100%', height: '100%', objectFit: 'contain',
            filter: 'drop-shadow(0 20px 30px rgba(43,34,48,0.3))',
          }}/>
        </button>
      )}

      {stage === 'cromo' && (
        <>
          <div style={{
            position: 'absolute', top: 60, left: 28, right: 28, textAlign: 'center',
            animation: 'cardIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 12, color: T.ink2, letterSpacing: 2 }}>
              ¡DESBLOQUEASTE UN CROMO!
            </div>
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 28, color: T.ink, lineHeight: 1, marginTop: 4 }}>
              {pick.cromo.nombre}
            </div>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 13, color: T.ink2, marginTop: 2 }}>
              {pick.cromo.etiqueta}
            </div>
          </div>

          <div style={{
            position: 'absolute', top: 150, left: '50%',
            transform: 'translateX(-50%)', width: 200, height: 260,
            animation: 'cromoPop 0.7s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}>
            <img src={pick.cromo.imagen} alt={pick.cromo.nombre} style={{
              width: '100%', height: '100%', objectFit: 'contain',
              filter: 'drop-shadow(0 20px 30px rgba(43,34,48,0.35))',
            }}/>
          </div>

          <div style={{ position: 'absolute', top: 430, left: 16, right: 16,
            animation: 'cardIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) 0.2s both' }}>
            <div style={{
              background: T.white, border: `3px solid ${T.ink}`, borderRadius: 16,
              padding: '12px 14px', boxShadow: '0 4px 0 rgba(43,34,48,0.12)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                <Stat icon="💰" v={state.score.ahorro}     label="Ahorro" />
                <Stat icon="😊" v={state.score.bienestar}  label="Bienestar" />
                <Stat icon="⭐" v={state.score.reputacion} label="Reputación" />
                <Stat icon="🛡️" v={defensa}                label="Defensa" />
              </div>
              <div style={{
                marginTop: 10, padding: '8px 12px', background: T.cream, borderRadius: 12,
                fontFamily: FONT, fontWeight: 800, fontSize: 13, color: T.ink, lineHeight: 1.35,
              }}>
                <span style={{ color: T.orangeD }}>Michi:</span>{' '}
                {phrase} Tu superpoder: {pick.cromo.poder}.
              </div>
            </div>
          </div>

          <div style={{ position: 'absolute', bottom: 90, left: 16, right: 16, display: 'flex', gap: 8 }}>
            <ChunkyButton color={T.blue} dark={T.blueD} onClick={() => void compartir()}
              style={{ flex: 1, padding: '14px 4px', fontSize: 16 }}>
              💾 Descargar
            </ChunkyButton>
            <ChunkyButton onClick={reiniciar} style={{ flex: 1, padding: '14px 4px', fontSize: 16 }}>
              🔄 De nuevo
            </ChunkyButton>
          </div>

          {createPortal(
            <div
              style={{
                position: 'fixed',
                left: -99999,
                top: 0,
                pointerEvents: 'none',
                zIndex: -1,
              }}
              aria-hidden
            >
              <ShareCard
                ref={cardRef}
                cromo={pick.cromo}
                phrase={phrase}
                score={state.score}
                defensa={defensa}
                playerName={profile.nombre}
              />
            </div>,
            document.body,
          )}
        </>
      )}
    </div>
  );
}
