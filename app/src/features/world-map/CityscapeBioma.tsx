import { useState } from 'react';
import { T } from '@shared/ui/tokens';

export function CityscapeBioma() {
  const [stars] = useState<readonly { l: number; t: number; d: number; dur: number }[]>(() =>
    Array.from({ length: 16 }, (_, i) => ({
      l: (i * 43) % 100,
      t: 5 + ((i * 7) % 18),
      d: (i % 3) * 0.4,
      dur: 2 + (i % 4) * 0.5,
    })),
  );

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden',
      background: 'linear-gradient(180deg, #FFC78A 0%, #F39B3A 30%, #E07A4B 65%, #5B3E70 100%)',
    }}>
      <div style={{
        position: 'absolute', left: '50%', top: '32%',
        transform: 'translate(-50%, -50%)',
        width: 180, height: 180, borderRadius: '50%',
        background: `radial-gradient(circle, ${T.butter} 0%, ${T.orange}aa 60%, transparent 100%)`,
        filter: 'blur(2px)',
      }}/>
      <svg viewBox="0 0 390 780" preserveAspectRatio="xMidYMax slice" style={{
        position: 'absolute', inset: 0, width: '100%', height: '100%',
      }}>
        <g fill="#5B3E70" opacity="0.7">
          <rect x="0"   y="430" width="50"  height="160"/>
          <rect x="48"  y="395" width="42"  height="195"/>
          <rect x="88"  y="420" width="38"  height="170"/>
          <rect x="124" y="380" width="56"  height="210"/>
          <rect x="178" y="410" width="40"  height="180"/>
          <rect x="216" y="370" width="48"  height="220"/>
          <rect x="262" y="400" width="44"  height="190"/>
          <rect x="304" y="385" width="50"  height="205"/>
          <rect x="352" y="415" width="40"  height="175"/>
        </g>
        <g fill="#3B3666">
          <rect x="-10" y="500" width="80"  height="280"/>
          <rect x="65"  y="460" width="60"  height="320"/>
          <rect x="120" y="490" width="70"  height="290"/>
          <rect x="185" y="440" width="80"  height="340"/>
          <rect x="260" y="480" width="65"  height="300"/>
          <rect x="320" y="450" width="80"  height="330"/>
        </g>
        <g fill="#FFD884" opacity="0.9">
          {Array.from({ length: 60 }).map((_, i) => {
            const x = (i * 37) % 390;
            const y = 470 + ((i * 53) % 280);
            return <rect key={i} x={x} y={y} width="6" height="8" rx="1"/>;
          })}
        </g>
        <rect x="0" y="720" width="390" height="60" fill="#2B2230"/>
      </svg>
      {stars.map((s, i) => (
        <div key={i} style={{
          position: 'absolute',
          left: `${s.l}%`,
          top: `${s.t}%`,
          width: 3, height: 3, borderRadius: '50%',
          background: T.white,
          opacity: 0.7,
          animation: `twinkle ${s.dur}s ease-in-out ${s.d}s infinite`,
        }}/>
      ))}
    </div>
  );
}
