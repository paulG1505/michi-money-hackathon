import { useMemo, useState, type PointerEvent } from 'react';
import { FONT, T, clampN } from '@shared/ui/tokens';
import { Dots, type MichiSprite } from '@shared/ui/primitives';
import { StationHUD } from '@features/metrics-hud/MetricsHUD';
import { useGameContext } from '@shared/hooks/use-game-context';
import { casaCardsFor, type CasaOpcion } from './casa-cards.data';

const SWIPE_THRESHOLD = 100;

interface DragState {
  x: number;
  dragging: boolean;
  startX: number;
}

const INITIAL_DRAG: DragState = { x: 0, dragging: false, startX: 0 };

function sprite(choice: 'si' | 'no' | null, mood: CasaOpcion['michiMood'] | null): MichiSprite {
  if (!choice) return 'idle';
  if (choice === 'si') return 'salto';
  if (mood === 'desagrado' || mood === 'triste') return 'desagrado';
  return 'profesor';
}

export function CasaStation() {
  const { profile, recordDecision, completeStation, goTo } = useGameContext();
  const cards = useMemo(() => casaCardsFor(profile.bucket), [profile.bucket]);
  const [idx, setIdx] = useState(0);
  const [drag, setDrag] = useState<DragState>(INITIAL_DRAG);
  const [reaction, setReaction] = useState<{ text: string; mood: 'si' | 'no'; sprite: MichiSprite } | null>(null);

  const card = cards[idx];

  function commit(choice: 'si' | 'no') {
    if (!card) return;
    const op = card.opciones[choice];
    const dir = choice === 'si' ? 1 : -1;
    setDrag({ x: dir * 700, dragging: false, startX: 0 });
    setReaction({
      text: op.reaccion.replaceAll('{nombre}', profile.nombre),
      mood: choice,
      sprite: sprite(choice, op.michiMood),
    });
    recordDecision({
      cartaId: card.id,
      opcionElegida: choice,
      delta: op.delta,
      cromoAffinity: op.cromoAffinity,
      highlight: card.dilema,
    });
    setTimeout(() => {
      if (idx + 1 >= cards.length) {
        completeStation('station-casa');
        goTo('world-map');
      } else {
        setIdx(idx + 1);
        setDrag(INITIAL_DRAG);
        setReaction(null);
      }
    }, 1400);
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (reaction) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ x: 0, dragging: true, startX: e.clientX });
  }
  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!drag.dragging) return;
    setDrag((d) => ({ ...d, x: e.clientX - d.startX }));
  }
  function onPointerUp() {
    if (!drag.dragging) return;
    if (drag.x > SWIPE_THRESHOLD) commit('si');
    else if (drag.x < -SWIPE_THRESHOLD) commit('no');
    else setDrag(INITIAL_DRAG);
  }

  if (!card) return null;

  const rotation = drag.x * 0.07;
  const opYes = clampN(drag.x / 100, 0, 1);
  const opNo = clampN(-drag.x / 100, 0, 1);

  return (
    <div style={{ position: 'absolute', inset: 0,
      background: `radial-gradient(120% 60% at 50% 0%, ${T.butter} 0%, ${T.cream2} 35%, ${T.cream} 80%)`,
      overflow: 'hidden',
    }}>
      <Dots />
      <StationHUD station="🏠 CASA" onBack={() => goTo('world-map')} />

      <div style={{ position: 'absolute', top: 180, left: 0, right: 0, textAlign: 'center',
        fontFamily: FONT, fontWeight: 900, fontSize: 14, color: T.ink2, letterSpacing: 1 }}>
        DILEMA {idx + 1}/{cards.length}
      </div>

      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        style={{
          position: 'absolute', top: 220, left: 28, right: 28, height: 330,
          background: T.white, border: `4px solid ${T.ink}`, borderRadius: 26,
          boxShadow: '0 18px 40px rgba(75,40,20,0.18), 0 4px 10px rgba(75,40,20,0.08)',
          padding: 22,
          display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
          transform: `translateX(${drag.x}px) rotate(${rotation}deg)`,
          transition: drag.dragging ? 'none' : 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
          cursor: drag.dragging ? 'grabbing' : 'grab',
          touchAction: 'none', userSelect: 'none',
        }}
      >
        <div style={{
          alignSelf: 'flex-start',
          fontFamily: FONT, fontWeight: 800, fontSize: 11, letterSpacing: 1,
          background: T.cream, color: T.ink2,
          padding: '5px 10px', borderRadius: 99, border: `2px solid ${T.ink2}`,
        }}>🏠 CASA</div>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8px 0' }}>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 22, color: T.ink, textAlign: 'center', lineHeight: 1.2 }}>
            {card.dilema}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, fontFamily: FONT, fontSize: 12, fontWeight: 900 }}>
          <div style={{ flex: 1, padding: '8px 0', textAlign: 'center', color: T.red,   background: `${T.red}15`,   border: `2px dashed ${T.red}`,   borderRadius: 10 }}>← {card.opciones.no.label}</div>
          <div style={{ flex: 1, padding: '8px 0', textAlign: 'center', color: T.green, background: `${T.green}15`, border: `2px dashed ${T.green}`, borderRadius: 10 }}>{card.opciones.si.label} →</div>
        </div>
        <div style={{ position: 'absolute', top: 22, left: 22, transform: 'rotate(-12deg)', opacity: opNo,
          border: `5px solid ${T.red}`, color: T.red, padding: '4px 12px', borderRadius: 10,
          fontFamily: FONT, fontWeight: 900, fontSize: 26, letterSpacing: 2 }}>NO</div>
        <div style={{ position: 'absolute', top: 22, right: 22, transform: 'rotate(12deg)', opacity: opYes,
          border: `5px solid ${T.green}`, color: T.green, padding: '4px 16px', borderRadius: 10,
          fontFamily: FONT, fontWeight: 900, fontSize: 26, letterSpacing: 2 }}>SÍ</div>
      </div>

      <div style={{ position: 'absolute', bottom: 190, left: 28, right: 28, textAlign: 'center' }}>
        {reaction ? (
          <div key={reaction.text} style={{
            fontFamily: FONT, fontWeight: 800, fontSize: 15, color: T.ink, lineHeight: 1.3,
            background: T.white, border: `3px solid ${T.ink}`, borderRadius: 16, padding: '10px 14px',
            animation: 'cardIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
            boxShadow: '0 4px 0 rgba(43,34,48,0.12)',
          }}>
            <span style={{ color: reaction.mood === 'si' ? T.green : T.red }}>Michi:</span>{' '}{reaction.text}
          </div>
        ) : (
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 13, color: T.ink2 }}>
            Arrastra la carta o usa los botones
          </div>
        )}
      </div>

      <div style={{ position: 'absolute', bottom: 90, left: 28, right: 28, display: 'flex', gap: 12 }}>
        <button
          onClick={() => !reaction && commit('no')}
          disabled={!!reaction}
          style={{
            flex: 1, height: 60, borderRadius: 20, border: `3px solid ${T.ink}`,
            background: T.red, color: T.white, fontFamily: FONT, fontWeight: 900, fontSize: 30,
            boxShadow: '0 5px 0 rgba(43,34,48,0.35)', cursor: 'pointer',
            opacity: reaction ? 0.5 : 1,
          }}
        >✕</button>
        <button
          onClick={() => !reaction && commit('si')}
          disabled={!!reaction}
          style={{
            flex: 1, height: 60, borderRadius: 20, border: `3px solid ${T.ink}`,
            background: T.green, color: T.white, fontFamily: FONT, fontWeight: 900, fontSize: 30,
            boxShadow: '0 5px 0 rgba(43,34,48,0.35)', cursor: 'pointer',
            opacity: reaction ? 0.5 : 1,
          }}
        >✓</button>
      </div>

    </div>
  );
}
