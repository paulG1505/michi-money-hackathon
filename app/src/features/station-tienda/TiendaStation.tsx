import { useMemo, useState } from 'react';
import { FONT, T } from '@shared/ui/tokens';
import { Dots, ChunkyButton } from '@shared/ui/primitives';
import { StationHUD } from '@features/metrics-hud/MetricsHUD';
import { useGameContext } from '@shared/hooks/use-game-context';
import { evaluarCompra, tiendaSetFor, type Producto } from './productos.data';

export function TiendaStation() {
  const { profile, recordDecision, completeStation, goTo } = useGameContext();
  const set = useMemo(() => tiendaSetFor(profile.bucket), [profile.bucket]);
  const [carrito, setCarrito] = useState<Producto[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const total = carrito.reduce((a, p) => a + p.precio, 0);
  const restante = set.presupuesto - total;

  function toggle(p: Producto) {
    const has = carrito.find((c) => c.id === p.id);
    if (has) {
      setCarrito(carrito.filter((c) => c.id !== p.id));
    } else if (total + p.precio <= set.presupuesto) {
      setCarrito([...carrito, p]);
    } else {
      setFeedback('¡No te alcanza el presupuesto!');
      setTimeout(() => setFeedback(null), 1400);
    }
  }

  function comprar() {
    const result = evaluarCompra(set.productos, carrito, set.presupuesto);
    recordDecision({
      cartaId: `tienda-${profile.bucket}`,
      opcionElegida: carrito.map((c) => c.id).join(','),
      delta: result.delta,
      cromoAffinity: result.cromoAffinity,
      highlight: result.highlight,
    });
    completeStation('station-tienda');
    goTo('world-map');
  }

  return (
    <div style={{ position: 'absolute', inset: 0,
      background: `linear-gradient(180deg, #FFE8C4 0%, ${T.cream2} 100%)`,
      overflow: 'hidden',
    }}>
      <Dots />
      <StationHUD station="🛒 TIENDA" onBack={() => goTo('world-map')} />

      <div style={{ position: 'absolute', top: 175, left: 14, right: 14,
        background: T.green, border: `3px solid ${T.ink}`, borderRadius: 16, padding: '10px 14px',
        boxShadow: '0 4px 0 rgba(43,34,48,0.15)', color: T.white,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
        fontFamily: FONT, fontWeight: 900, whiteSpace: 'nowrap',
      }}>
        <span style={{ fontSize: 13, letterSpacing: 1 }}>PRESUPUESTO</span>
        <span style={{ fontSize: 22 }}>${restante} <span style={{ fontSize: 12, opacity: 0.85 }}>/ ${set.presupuesto}</span></span>
      </div>

      <div style={{ position: 'absolute', top: 240, left: 14, right: 14, display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)', gap: 10,
      }}>
        {set.productos.map((p) => {
          const inCart = !!carrito.find((c) => c.id === p.id);
          const tooExpensive = !inCart && (total + p.precio > set.presupuesto);
          return (
            <button
              key={p.id}
              onClick={() => toggle(p)}
              disabled={tooExpensive}
              style={{
                padding: '12px 6px 10px',
                background: inCart ? T.green : T.white,
                border: `3px solid ${tooExpensive ? 'rgba(43,34,48,0.25)' : T.ink}`,
                borderRadius: 16,
                boxShadow: inCart ? `0 4px 0 ${T.greenD}` : '0 3px 0 rgba(43,34,48,0.15)',
                fontFamily: FONT, fontWeight: 800,
                cursor: tooExpensive ? 'not-allowed' : 'pointer',
                opacity: tooExpensive ? 0.4 : 1,
                transition: 'transform 100ms',
                transform: inCart ? 'scale(1.04)' : 'scale(1)',
              }}
            >
              <div style={{ fontSize: 34, lineHeight: 1 }}>{p.emoji}</div>
              <div style={{ fontSize: 12, color: inCart ? T.white : T.ink, marginTop: 4 }}>{p.nombre}</div>
              <div style={{ fontSize: 14, color: inCart ? T.white : T.orangeD, fontWeight: 900, marginTop: 2 }}>${p.precio}</div>
            </button>
          );
        })}
      </div>

      <div style={{ position: 'absolute', bottom: 130, left: 14, right: 14,
        background: T.white, border: `3px solid ${T.ink}`, borderRadius: 16, padding: '10px 14px',
        boxShadow: '0 4px 0 rgba(43,34,48,0.15)', minHeight: 60,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{ fontFamily: FONT, fontWeight: 900, color: T.ink, fontSize: 14 }}>
            🛒 CARRITO ({carrito.length})
          </span>
          <span style={{ fontFamily: FONT, fontWeight: 900, color: T.orangeD, fontSize: 18 }}>${total}</span>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', minHeight: 28 }}>
          {carrito.length === 0 ? (
            <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 12, color: T.ink2, opacity: 0.7 }}>
              Toca los productos para agregar
            </span>
          ) : (
            carrito.map((c) => (
              <span key={c.id} style={{ fontSize: 22, animation: 'cardIn 0.3s' }}>{c.emoji}</span>
            ))
          )}
        </div>
      </div>

      {feedback && (
        <div style={{ position: 'absolute', bottom: 200, left: 28, right: 28, textAlign: 'center',
          fontFamily: FONT, fontWeight: 900, color: T.red, fontSize: 14,
          animation: 'cardIn 0.3s', textShadow: '0 1px 0 rgba(255,255,255,0.8)',
        }}>{feedback}</div>
      )}

      <div style={{ position: 'absolute', bottom: 60, left: 28, right: 28 }}>
        <ChunkyButton full onClick={comprar} disabled={carrito.length === 0}>
          Comprar y salir ({carrito.length} cosa{carrito.length === 1 ? '' : 's'})
        </ChunkyButton>
      </div>
    </div>
  );
}
