import { useEffect, useState } from 'react';
import { FONT, T } from '@shared/ui/tokens';
import { Sparkles } from '@shared/ui/primitives';
import { useGameContext } from '@shared/hooks/use-game-context';

const STEP_MS = 1100;

export function GeneratingScreen() {
  const { profile, goTo } = useGameContext();
  const messages = [
    'Analizando tu edad...',
    `Eligiendo dilemas para alguien de ${String(profile.edad)} años...`,
    `Personalizando con tu nombre, ${profile.nombre}...`,
    'Construyendo tu mundo de 4 estaciones...',
  ];
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (idx >= messages.length - 1) {
      const t = setTimeout(() => goTo('world-map'), STEP_MS);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setIdx(idx + 1), STEP_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden',
      background: 'linear-gradient(180deg, #C8E5FB 0%, #B0D5F4 60%, #98C5EC 100%)' }}>
      <img src="/assets/biomas/kid.png" alt="" style={{
        position: 'absolute', inset: 0, width: '100%', height: '100%',
        objectFit: 'cover', opacity: 0.65, mixBlendMode: 'lighten',
      }} />
      <Sparkles />

      <div style={{ position: 'absolute', top: 60, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <img src="/assets/logo/isotipo.png" alt="" style={{ width: 130, filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.18))' }}/>
      </div>

      <div style={{
        position: 'absolute', top: 175, left: 28, right: 28, textAlign: 'center',
        fontFamily: FONT, fontWeight: 900, fontSize: 24, color: T.white, lineHeight: 1.1,
        textShadow: '0 3px 0 rgba(43,34,48,0.35), 0 6px 18px rgba(43,34,48,0.25)',
      }}>
        Diseñando tu aventura
      </div>

      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        animation: 'bounceMichi 1.4s ease-in-out infinite',
      }}>
        <div style={{
          position: 'absolute', inset: -30,
          background: 'radial-gradient(circle, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0) 70%)',
          animation: 'pulse 1.8s ease-in-out infinite',
        }}/>
        <img src="/assets/michi/idle.png" alt="" style={{ width: 200, position: 'relative',
          filter: 'drop-shadow(0 16px 24px rgba(43,34,48,0.25))' }} />
      </div>

      <div style={{ position: 'absolute', bottom: 130, left: 28, right: 28, textAlign: 'center', minHeight: 80 }}>
        <div key={idx} style={{
          fontFamily: FONT, fontWeight: 800, fontSize: 17, color: T.white,
          textShadow: '0 2px 0 rgba(43,34,48,0.3)',
          animation: 'msgIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
          lineHeight: 1.35,
        }}>{messages[idx]}</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 22 }}>
          {messages.map((_, i) => (
            <div key={i} style={{
              width: i === idx ? 30 : 10, height: 10, borderRadius: 99,
              background: i <= idx ? T.white : 'rgba(255,255,255,0.4)',
              transition: 'width 0.4s',
            }}/>
          ))}
        </div>
      </div>
    </div>
  );
}
