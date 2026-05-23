import { useEffect, useState } from 'react';
import { FONT, T } from '@shared/ui/tokens';
import { ChunkyButton, Sparkles } from '@shared/ui/primitives';
import { useGameContext } from '@shared/hooks/use-game-context';
import type { Genero } from '@domain/player-profile/player-profile';

const MIN_AGE = 8;
const MAX_AGE = 18;

interface GeneroOption {
  value: Genero;
  emoji: string;
  label: string;
  color: string;
  dark: string;
}

const GENEROS: readonly GeneroOption[] = [
  { value: 'M', emoji: '👦', label: 'Niño',  color: T.sky2,  dark: T.blueD },
  { value: 'F', emoji: '👧', label: 'Niña',  color: T.red,   dark: T.redD },
  { value: 'O', emoji: '🤔', label: 'Otre',  color: T.purple, dark: '#6F5BBE' },
];

export function MetaScreen() {
  const { state, setProfile, goTo } = useGameContext();
  const [edad, setEdad] = useState<number>(state.profile.edad || 12);
  const [genero, setGenero] = useState<Genero>(state.profile.genero ?? 'M');

  const canStart = edad >= MIN_AGE && edad <= MAX_AGE;
  const nombre = state.profile.nombre || 'amigui';

  function dec() {
    setEdad((e) => Math.max(MIN_AGE, e - 1));
  }
  function inc() {
    setEdad((e) => Math.min(MAX_AGE, e + 1));
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent): void {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        dec();
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        inc();
      } else if (e.key === 'Enter' && canStart) {
        e.preventDefault();
        empezar();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canStart, edad, genero, state.profile.nombre]);
  function empezar() {
    if (!canStart) return;
    setProfile({ nombre: state.profile.nombre, edad, genero });
    goTo('generating');
  }

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        background: `linear-gradient(180deg, #CFE8FB 0%, ${T.sky} 60%, ${T.cream2} 100%)`,
      }}
    >
      <Sparkles count={12} />

      <button
        onClick={() => goTo('onboarding-name')}
        aria-label="Volver"
        style={{
          position: 'absolute',
          top: 18,
          left: 18,
          width: 44,
          height: 44,
          borderRadius: 14,
          background: T.white,
          border: `2px solid ${T.ink}`,
          color: T.ink,
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 22,
          cursor: 'pointer',
          boxShadow: '0 3px 0 rgba(43,34,48,0.18)',
          zIndex: 5,
        }}
      >
        ←
      </button>

      <div
        style={{
          position: 'absolute',
          top: 56,
          left: 28,
          right: 28,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 24,
            color: T.ink,
            lineHeight: 1.15,
          }}
        >
          Mucho gusto,
          <br />
          <span style={{ color: T.orangeD }}>{nombre}</span> 👋
        </div>
        <div
          style={{
            marginTop: 6,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 14,
            color: T.ink2,
          }}
        >
          Cuéntame un par de cosas
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 180,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 110,
          height: 110,
          animation: 'floatY 3s ease-in-out infinite',
        }}
      >
        <img
          src="/assets/michi/profesor.png"
          alt=""
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            filter: 'drop-shadow(0 10px 16px rgba(43,34,48,0.22))',
          }}
        />
      </div>

      <div
        style={{
          position: 'absolute',
          top: 310,
          left: 24,
          right: 24,
          background: T.white,
          border: `3px solid ${T.ink}`,
          borderRadius: 18,
          padding: '12px 14px',
          boxShadow: '0 4px 0 rgba(43,34,48,0.12)',
        }}
      >
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 12,
            letterSpacing: 1.5,
            color: T.ink2,
            textAlign: 'center',
            marginBottom: 8,
          }}
        >
          ¿CUÁNTOS AÑOS TIENES?
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <StepperBtn
            label="−"
            ariaLabel="Restar un año"
            onClick={dec}
            disabled={edad <= MIN_AGE}
          />
          <div
            key={edad}
            role="spinbutton"
            aria-valuemin={MIN_AGE}
            aria-valuemax={MAX_AGE}
            aria-valuenow={edad}
            aria-label="Edad"
            style={{
              flex: 1,
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 48,
              color: T.ink,
              textAlign: 'center',
              lineHeight: 1,
              animation: 'cardIn 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          >
            {edad}
            <span style={{ fontSize: 14, color: T.ink2, marginLeft: 6, fontWeight: 800 }}>
              años
            </span>
          </div>
          <StepperBtn
            label="+"
            ariaLabel="Sumar un año"
            onClick={inc}
            disabled={edad >= MAX_AGE}
          />
        </div>
        <div
          style={{
            marginTop: 6,
            fontFamily: FONT,
            fontWeight: 700,
            fontSize: 11,
            color: T.ink2,
            textAlign: 'center',
            opacity: 0.7,
          }}
        >
          entre {MIN_AGE} y {MAX_AGE}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 470,
          left: 24,
          right: 24,
        }}
      >
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 12,
            letterSpacing: 1.5,
            color: T.ink2,
            textAlign: 'center',
            marginBottom: 8,
          }}
        >
          ¿QUIÉN ERES?
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {GENEROS.map((g) => {
            const selected = genero === g.value;
            return (
              <button
                key={g.value}
                onClick={() => setGenero(g.value)}
                aria-pressed={selected}
                style={{
                  flex: 1,
                  padding: '14px 4px',
                  background: selected ? g.color : T.white,
                  border: `3px solid ${selected ? T.ink : 'rgba(43,34,48,0.6)'}`,
                  borderRadius: 16,
                  color: selected ? T.white : T.ink,
                  fontFamily: FONT,
                  fontWeight: 900,
                  cursor: 'pointer',
                  boxShadow: selected ? `0 5px 0 ${g.dark}` : '0 3px 0 rgba(43,34,48,0.12)',
                  transition: 'transform 100ms, background 100ms',
                  transform: selected ? 'translateY(-2px)' : 'translateY(0)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <span style={{ fontSize: 32, lineHeight: 1 }}>{g.emoji}</span>
                <span style={{ fontSize: 13 }}>{g.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 60,
          left: 28,
          right: 28,
        }}
      >
        <ChunkyButton
          full
          onClick={empezar}
          disabled={!canStart}
          style={canStart ? { animation: 'pulseBtn 1.4s ease-in-out infinite' } : undefined}
        >
          ¡Empezar! 🎮
        </ChunkyButton>
      </div>
    </div>
  );
}

function StepperBtn({
  label,
  ariaLabel,
  onClick,
  disabled,
}: {
  label: string;
  ariaLabel: string;
  onClick: () => void;
  disabled: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onClick={onClick}
      disabled={disabled}
      style={{
        width: 56,
        height: 56,
        borderRadius: 18,
        background: disabled ? 'rgba(43,34,48,0.08)' : T.orange,
        color: disabled ? T.ink2 : T.white,
        border: `3px solid ${disabled ? 'rgba(43,34,48,0.25)' : T.ink}`,
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: 32,
        cursor: disabled ? 'not-allowed' : 'pointer',
        boxShadow: disabled ? 'none' : `0 4px 0 ${T.orangeD}`,
        opacity: disabled ? 0.55 : 1,
        flexShrink: 0,
        lineHeight: 1,
      }}
    >
      {label}
    </button>
  );
}
