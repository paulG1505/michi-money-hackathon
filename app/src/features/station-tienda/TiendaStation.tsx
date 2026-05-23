import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Bioma } from '@shared/ui/Bioma';
import { Michi } from '@shared/ui/Michi';
import { useGameContext } from '@shared/hooks/use-game-context';
import { evaluarCompra, tiendaSetFor, type Producto } from './productos.data';

export function TiendaStation() {
  const { profile, recordDecision, completeStation, goTo } = useGameContext();
  const set = useMemo(() => tiendaSetFor(profile.bucket), [profile.bucket]);
  const [carrito, setCarrito] = useState<Producto[]>([]);
  const total = carrito.reduce((a, p) => a + p.precio, 0);
  const restante = set.presupuesto - total;

  function toggle(p: Producto) {
    setCarrito((c) => (c.find((x) => x.id === p.id) ? c.filter((x) => x.id !== p.id) : [...c, p]));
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
    <Bioma bucket={profile.bucket} className="h-full">
      <div className="h-full flex flex-col p-4 gap-3">
        <div className="panel flex items-center justify-between py-3">
          <div>
            <div className="text-xs text-michi-dark/60">Presupuesto</div>
            <div className="font-display text-xl">${set.presupuesto}</div>
          </div>
          <div className={`font-display text-2xl ${restante < 0 ? 'text-red-500' : 'text-green-600'}`}>
            ${restante}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 flex-1 content-start">
          {set.productos.map((p) => {
            const inCart = !!carrito.find((c) => c.id === p.id);
            return (
              <motion.button
                key={p.id}
                onClick={() => toggle(p)}
                whileTap={{ scale: 0.92 }}
                className={`panel py-3 flex flex-col items-center gap-1 ${inCart ? 'ring-4 ring-michi-orange' : ''}`}
              >
                <span className="text-3xl">{p.emoji}</span>
                <span className="text-[10px] font-bold">{p.nombre}</span>
                <span className="text-xs text-michi-dark/70">${p.precio}</span>
              </motion.button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <Michi mood="cocina" size={70} />
          <button
            disabled={carrito.length === 0}
            onClick={comprar}
            className="btn-primary flex-1 disabled:opacity-50"
          >
            Comprar ({carrito.length})
          </button>
        </div>
      </div>
    </Bioma>
  );
}
