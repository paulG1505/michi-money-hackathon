import { useMemo, useState, type CSSProperties } from 'react';
import { FONT, T } from '@shared/ui/tokens';
import { CornerMichi, type MichiSprite } from '@shared/ui/primitives';
import { StationHUD } from '@features/metrics-hud/MetricsHUD';
import { useGameContext } from '@shared/hooks/use-game-context';
import { mensajesFor, type Veredicto } from './mensajes.data';

interface ActionBtnProps {
  icon: string;
  label: string;
  color: string;
  dark: string;
  onClick: () => void;
  disabled: boolean;
}

function ActionBtn({ icon, label, color, dark, onClick, disabled }: ActionBtnProps) {
  const style: CSSProperties = {
    flex: 1, padding: '12px 4px',
    background: color, color: T.white,
    border: `2px solid ${T.ink}`, borderRadius: 16,
    fontFamily: FONT, fontWeight: 900,
    boxShadow: disabled ? 'none' : `0 5px 0 ${dark}`,
    cursor: disabled ? 'default' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
  };
  return (
    <button onClick={onClick} disabled={disabled} style={style}>
      <span style={{ fontSize: 22 }}>{icon}</span>
      <span style={{ fontSize: 13 }}>{label}</span>
    </button>
  );
}

export function InternetStation() {
  const { profile, recordDecision, completeStation, goTo } = useGameContext();
  const lista = useMemo(() => mensajesFor(profile.bucket), [profile.bucket]);
  const [i, setI] = useState(0);
  const [resolved, setResolved] = useState<{ action: Veredicto; correct: boolean; explain: string } | null>(null);
  const [scores, setScores] = useState({ correctos: 0, errores: 0 });

  const m = lista[i];

  function finish(correctos: number, errores: number) {
    const defensaDelta = Math.min(50, correctos * 10 - errores * 5);
    const reputacionDelta = correctos * 2;
    const cromoAffinity: Record<string, number> = {};
    if (correctos === lista.length) cromoAffinity['gato-hacker'] = 4;
    else if (correctos >= lista.length - 1) cromoAffinity['gato-hacker'] = 2;
    if (errores >= 3) cromoAffinity['gato-gamin'] = 1;
    recordDecision({
      cartaId: `internet-${profile.bucket}`,
      opcionElegida: `correctos=${correctos},errores=${errores}`,
      delta: { defensa: defensaDelta, reputacion: reputacionDelta },
      cromoAffinity,
      highlight: errores === 0 ? 'detectaste todas las trampas' : `detectaste ${correctos} de ${lista.length}`,
    });
    completeStation('station-internet');
    goTo('world-map');
  }

  function decidir(v: Veredicto) {
    if (!m) return;
    const correct = v === m.correcto;
    const nextScores = {
      correctos: correct ? scores.correctos + 1 : scores.correctos,
      errores: correct ? scores.errores : scores.errores + 1,
    };
    setScores(nextScores);
    setResolved({ action: v, correct, explain: m.explicacion });
    setTimeout(() => {
      if (i + 1 >= lista.length) {
        finish(nextScores.correctos, nextScores.errores);
      } else {
        setI(i + 1);
        setResolved(null);
      }
    }, 1600);
  }

  if (!m) return null;

  const sprite: MichiSprite = resolved?.correct ? 'salto' : resolved ? 'desagrado' : 'profesor';

  return (
    <div style={{ position: 'absolute', inset: 0,
      background: `linear-gradient(180deg, ${T.navy} 0%, ${T.navyD} 100%)`,
      overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 0.07,
        backgroundImage: `repeating-linear-gradient(90deg, transparent 0 18px, ${T.green} 18px 19px)`,
      }} />

      <StationHUD station="📱 INTERNET" onBack={() => goTo('world-map')} />

      <div style={{ position: 'absolute', top: 180, left: 14, right: 14, bottom: 240,
        background: 'rgba(255,255,255,0.05)', border: '2px solid rgba(255,255,255,0.15)',
        borderRadius: 18, padding: 14, overflow: 'hidden',
      }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 12, color: 'rgba(255,255,255,0.55)', letterSpacing: 1, marginBottom: 8 }}>
          MENSAJES ({i + 1}/{lista.length})
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%', background: T.white, border: `2px solid ${T.ink}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
          }}>{m.avatar}</div>
          <div>
            <div style={{ fontFamily: FONT, fontWeight: 900, color: T.white, fontSize: 14 }}>{m.remitente}</div>
            <div style={{ fontFamily: FONT, fontWeight: 700, color: 'rgba(255,255,255,0.5)', fontSize: 11 }}>ahora · móvil</div>
          </div>
        </div>

        <div key={m.id} style={{
          background: T.white, color: T.ink,
          border: `3px solid ${T.ink}`, borderRadius: 18,
          padding: '14px 16px', fontFamily: FONT, fontWeight: 800, fontSize: 16,
          lineHeight: 1.35, boxShadow: '0 4px 0 rgba(0,0,0,0.25)',
          animation: 'cardIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}>
          {m.texto}
        </div>

        {resolved && (
          <div style={{
            marginTop: 12,
            background: resolved.correct ? `${T.green}33` : `${T.red}33`,
            border: `2px solid ${resolved.correct ? T.green : T.red}`,
            borderRadius: 14, padding: '10px 12px',
            fontFamily: FONT, fontWeight: 800, fontSize: 14,
            color: T.white, lineHeight: 1.3,
            animation: 'cardIn 0.4s',
          }}>
            <div style={{ fontWeight: 900, marginBottom: 2 }}>{resolved.correct ? '✓ ¡Bien!' : '✗ Cuidado'}</div>
            {resolved.explain.replaceAll('{nombre}', profile.nombre)}
          </div>
        )}
      </div>

      <div style={{ position: 'absolute', bottom: 60, left: 14, right: 14, display: 'flex', gap: 8 }}>
        <ActionBtn icon="✅" label="Confiar"   color={T.green} dark={T.greenD} onClick={() => !resolved && decidir('confiar')}   disabled={!!resolved} />
        <ActionBtn icon="🚫" label="Bloquear"  color={T.red}   dark={T.redD}   onClick={() => !resolved && decidir('bloquear')}  disabled={!!resolved} />
        <ActionBtn icon="👀" label="Verificar" color={T.blue}  dark={T.blueD}  onClick={() => !resolved && decidir('verificar')} disabled={!!resolved} />
      </div>

      <CornerMichi sprite={sprite} side="right" bottom={170} size={80} />
    </div>
  );
}
