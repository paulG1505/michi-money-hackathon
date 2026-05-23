import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { FONT, T } from '@shared/ui/tokens';
import { ChunkyButton, Sparkles } from '@shared/ui/primitives';
import { useGameContext } from '@shared/hooks/use-game-context';

const NAME_REGEX = /^[A-Za-zÀ-ÿñÑ' ]+$/;
const MIN_LEN = 2;
const MAX_LEN = 20;

function validateName(raw: string): { ok: boolean; reason: string | null; clean: string } {
  const clean = raw.trim().replace(/\s+/g, ' ');
  if (clean.length === 0) {
    // Distinguish "field never touched" from "user typed only whitespace"
    if (raw.length === 0) return { ok: false, reason: null, clean };
    return { ok: false, reason: 'Escribe tu nombre', clean };
  }
  if (clean.length < MIN_LEN) return { ok: false, reason: 'Muy corto (mínimo 2 letras)', clean };
  if (clean.length > MAX_LEN) return { ok: false, reason: `Máximo ${String(MAX_LEN)} letras`, clean };
  if (!NAME_REGEX.test(clean)) return { ok: false, reason: 'Solo letras y espacios', clean };
  return { ok: true, reason: null, clean };
}

export function NameScreen() {
  const { state, setProfile, goTo } = useGameContext();
  const [raw, setRaw] = useState(state.profile.nombre);
  const [touched, setTouched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const v = validateName(raw);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setRaw(e.target.value);
  }

  function handleSubmit() {
    setTouched(true);
    if (!v.ok) return;
    setProfile({ ...state.profile, nombre: v.clean });
    goTo('onboarding-meta');
  }

  function handleKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') handleSubmit();
  }

  const showError = touched && !v.ok && raw.length > 0;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        background: `linear-gradient(180deg, #FFE8C4 0%, ${T.cream2} 60%, ${T.cream} 100%)`,
      }}
    >
      <Sparkles count={14} />

      <div
        style={{
          position: 'absolute',
          top: 40,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 180,
          height: 180,
          animation: 'floatY 3s ease-in-out infinite',
          zIndex: 1,
        }}
      >
        <img
          src="/assets/michi/amor.png"
          alt=""
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            filter: 'drop-shadow(0 14px 20px rgba(43,34,48,0.22))',
          }}
        />
      </div>

      <div
        style={{
          position: 'absolute',
          top: 240,
          left: 28,
          right: 28,
          textAlign: 'center',
          zIndex: 2,
        }}
      >
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 28,
            color: T.ink,
            lineHeight: 1.1,
          }}
        >
          ¡Hola! 👋
        </div>
        <div
          style={{
            marginTop: 6,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 16,
            color: T.ink2,
          }}
        >
          ¿Cómo te llamas?
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 340,
          left: 28,
          right: 28,
          zIndex: 2,
        }}
      >
        <label
          htmlFor="onb-name"
          style={{
            display: 'block',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 12,
            color: T.ink2,
            letterSpacing: 1.5,
            marginBottom: 6,
            textAlign: 'center',
          }}
        >
          TU NOMBRE
        </label>
        <input
          ref={inputRef}
          id="onb-name"
          type="text"
          value={raw}
          onChange={handleChange}
          onKeyDown={handleKey}
          onBlur={() => setTouched(true)}
          autoComplete="given-name"
          autoCorrect="off"
          autoCapitalize="words"
          spellCheck={false}
          inputMode="text"
          enterKeyHint="next"
          maxLength={MAX_LEN + 5}
          placeholder="Ej. Lucía"
          aria-invalid={showError}
          aria-describedby="onb-name-help"
          style={{
            width: '100%',
            background: T.white,
            border: `3px solid ${showError ? T.red : T.ink}`,
            borderRadius: 16,
            padding: '14px 18px',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 20,
            color: T.ink,
            textAlign: 'center',
            outline: 'none',
            boxShadow: '0 4px 0 rgba(43,34,48,0.12)',
            transition: 'border-color 120ms',
          }}
        />
        <div
          id="onb-name-help"
          role={showError ? 'alert' : undefined}
          style={{
            minHeight: 20,
            marginTop: 8,
            textAlign: 'center',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 13,
            color: showError ? T.red : T.ink2,
            opacity: showError || !v.ok ? 1 : 0.7,
          }}
        >
          {showError ? v.reason : v.ok ? `¡Listo, ${v.clean}!` : 'Entre 2 y 20 letras'}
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
        <ChunkyButton full onClick={handleSubmit} disabled={!v.ok}>
          Siguiente →
        </ChunkyButton>
      </div>
    </div>
  );
}
