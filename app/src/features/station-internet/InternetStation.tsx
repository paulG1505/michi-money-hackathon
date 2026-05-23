import { useEffect, useMemo, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { FONT, T } from '@shared/ui/tokens';
import { ChunkyButton } from '@shared/ui/primitives';
import { StationHUD } from '@features/metrics-hud/MetricsHUD';
import { useGameContext } from '@shared/hooks/use-game-context';
import { mensajesFor, tokenize, countSus, type Token } from './mensajes.data';

interface PerMessageStats {
  readonly sus: number;
  readonly susHit: number;
  readonly neutralHit: number;
}

function buildEmptyStats(sus: number): PerMessageStats {
  return { sus, susHit: 0, neutralHit: 0 };
}

interface FeedbackChip {
  readonly tone: 'good' | 'bad' | 'info';
  readonly text: string;
}

export function InternetStation() {
  const { profile, recordDecision, completeStation, goTo } = useGameContext();
  const lista = useMemo(() => mensajesFor(profile.bucket), [profile.bucket]);
  const [showIntro, setShowIntro] = useState(true);
  const [i, setI] = useState(0);
  const [tapped, setTapped] = useState<Set<number>>(new Set());
  const [previewTapped, setPreviewTapped] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackChip | null>(null);
  const [totals, setTotals] = useState({ susHit: 0, susTotal: 0, errors: 0 });

  const m = lista[i];

  const tokensWithPreview = useMemo<{ tokens: readonly Token[]; previewSus: boolean }>(() => {
    if (!m) return { tokens: [], previewSus: false };
    return {
      tokens: tokenize(m.template),
      previewSus: m.preview?.sus ?? false,
    };
  }, [m]);

  const stats = useMemo<PerMessageStats>(() => {
    if (!m) return buildEmptyStats(0);
    let susHit = 0;
    let neutralHit = 0;
    for (const t of tokensWithPreview.tokens) {
      if (!tapped.has(t.key)) continue;
      if (t.sus) susHit += 1;
      else if (!t.isWhitespace) neutralHit += 1;
    }
    const previewSusCount = m.preview?.sus ? 1 : 0;
    const susTotalForMessage = countSus(tokensWithPreview.tokens) + previewSusCount;
    let susHitTotal = susHit;
    let neutralHitTotal = neutralHit;
    if (m.preview) {
      if (previewTapped) {
        if (m.preview.sus) susHitTotal += 1;
        else neutralHitTotal += 1;
      }
    }
    return { sus: susTotalForMessage, susHit: susHitTotal, neutralHit: neutralHitTotal };
  }, [m, tokensWithPreview, tapped, previewTapped]);

  if (!m) return null;

  function tapToken(token: Token) {
    if (token.isWhitespace) return;
    if (tapped.has(token.key)) return;
    setTapped((prev) => {
      const next = new Set(prev);
      next.add(token.key);
      return next;
    });
    if (token.sus) {
      setFeedback({ tone: 'good', text: `✓ ${token.hint ?? '¡Bien visto!'}` });
    } else {
      setFeedback({ tone: 'bad', text: '✗ Eso no era una trampa' });
    }
  }

  function tapPreview() {
    if (!m || !m.preview || previewTapped) return;
    setPreviewTapped(true);
    if (m.preview.sus) {
      setFeedback({ tone: 'good', text: `✓ ${m.preview.hint ?? '¡Bien visto!'}` });
    } else {
      setFeedback({ tone: 'bad', text: '✗ Ese contacto es real, no lo bloquees' });
    }
  }

  function next() {
    if (!m) return;
    const isLastMsg = i + 1 >= lista.length;
    const newTotals = {
      susHit: totals.susHit + stats.susHit,
      susTotal: totals.susTotal + stats.sus,
      errors: totals.errors + stats.neutralHit,
    };
    setTotals(newTotals);

    if (isLastMsg) {
      const correctos = newTotals.susHit;
      const errores = newTotals.errors;
      const total = newTotals.susTotal;
      const defensaDelta = Math.max(0, Math.min(60, correctos * 8 - errores * 4));
      const reputacionDelta = correctos * 2;
      const cromoAffinity: Record<string, number> = {};
      if (correctos === total && errores === 0) cromoAffinity['gato-hacker'] = 4;
      else if (correctos >= total - 1) cromoAffinity['gato-hacker'] = 2;
      if (errores >= 3) cromoAffinity['gato-gamin'] = 1;
      recordDecision({
        cartaId: `internet-${profile.bucket}`,
        opcionElegida: `aciertos=${correctos},errores=${errores},total=${total}`,
        delta: { defensa: defensaDelta, reputacion: reputacionDelta },
        cromoAffinity,
        highlight:
          errores === 0 && correctos === total
            ? 'detectaste todas las trampas'
            : `detectaste ${correctos} de ${total} trampas`,
      });
      completeStation('station-internet');
      goTo('world-map');
      return;
    }

    setI(i + 1);
    setTapped(new Set());
    setPreviewTapped(false);
    setFeedback(null);
  }

  const allFound = stats.susHit === stats.sus;
  const isLegit = stats.sus === 0;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: `linear-gradient(180deg, ${T.navy} 0%, ${T.navyD} 100%)`,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.07,
          backgroundImage: `repeating-linear-gradient(90deg, transparent 0 18px, ${T.green} 18px 19px)`,
        }}
      />

      <StationHUD station="📱 INTERNET" onBack={() => goTo('world-map')} />

      {/* Mensaje card */}
      <div
        style={{
          position: 'absolute',
          top: 180,
          left: 14,
          right: 14,
          bottom: 200,
          background: 'rgba(255,255,255,0.06)',
          border: '2px solid rgba(255,255,255,0.15)',
          borderRadius: 18,
          padding: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: T.white,
                border: `2px solid ${T.ink}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 20,
              }}
            >
              {m.avatar}
            </div>
            <div>
              <div style={{ fontFamily: FONT, fontWeight: 900, color: T.white, fontSize: 14 }}>
                {m.remitente}
              </div>
              <div
                style={{
                  fontFamily: FONT,
                  fontWeight: 700,
                  color: 'rgba(255,255,255,0.55)',
                  fontSize: 11,
                }}
              >
                ahora · móvil
              </div>
            </div>
          </div>
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 11,
              letterSpacing: 1,
              color: 'rgba(255,255,255,0.55)',
            }}
          >
            {i + 1}/{lista.length}
          </div>
        </div>

        {/* Instrucción persistente */}
        <div
          style={{
            background: `linear-gradient(180deg, ${T.gold} 0%, #E8A91F 100%)`,
            border: `2px solid ${T.ink}`,
            borderRadius: 12,
            padding: '8px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            boxShadow: '0 3px 0 rgba(0,0,0,0.25)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            <span style={{ fontSize: 20, lineHeight: 1 }}>🎯</span>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: 13,
                  color: T.ink,
                  letterSpacing: 0.5,
                  lineHeight: 1.1,
                }}
              >
                TOCA LO SOSPECHOSO
              </div>
              <div
                style={{
                  fontFamily: FONT,
                  fontWeight: 700,
                  fontSize: 11,
                  color: T.ink2,
                  marginTop: 1,
                }}
              >
                {isLegit ? 'Si parece seguro, salta →' : 'Encuentra las trampas'}
              </div>
            </div>
          </div>
          <div
            style={{
              flexShrink: 0,
              background: T.white,
              border: `2px solid ${T.ink}`,
              borderRadius: 10,
              padding: '4px 10px',
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 15,
              color: T.ink,
              minWidth: 52,
              textAlign: 'center',
            }}
          >
            {stats.susHit}/{stats.sus}
          </div>
        </div>

        {m.preview && (
          <button
            onClick={tapPreview}
            disabled={previewTapped}
            style={{
              background: previewTapped
                ? m.preview.sus
                  ? `${T.green}33`
                  : `${T.red}33`
                : 'rgba(255,255,255,0.10)',
              border: `2px solid ${
                previewTapped ? (m.preview.sus ? T.green : T.red) : 'rgba(255,255,255,0.25)'
              }`,
              borderRadius: 10,
              padding: '6px 10px',
              color: T.white,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 13,
              textAlign: 'left',
              cursor: previewTapped ? 'default' : 'pointer',
              opacity: previewTapped && !m.preview.sus ? 0.6 : 1,
            }}
          >
            🔗 {m.preview.text} {previewTapped && (m.preview.sus ? ' ✓' : ' ✗')}
          </button>
        )}

        <div
          key={m.id}
          style={{
            background: T.white,
            color: T.ink,
            border: `3px solid ${T.ink}`,
            borderRadius: 16,
            padding: '12px 14px',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 16,
            lineHeight: 1.45,
            boxShadow: '0 4px 0 rgba(0,0,0,0.25)',
            animation: 'cardIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
            flex: 1,
            overflowY: 'auto',
          }}
        >
          {tokensWithPreview.tokens.map((t) => {
            if (t.isWhitespace) {
              return <span key={t.key}>{t.text}</span>;
            }
            const isTapped = tapped.has(t.key);
            const correctTap = isTapped && t.sus;
            const wrongTap = isTapped && !t.sus;
            const handleKey = (e: ReactKeyboardEvent<HTMLSpanElement>) => {
              if (isTapped) return;
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                tapToken(t);
              }
            };
            return (
              <span
                key={t.key}
                role="button"
                tabIndex={isTapped ? -1 : 0}
                aria-label={`Marcar como sospechoso: ${t.text}`}
                aria-pressed={isTapped}
                onClick={() => tapToken(t)}
                onKeyDown={handleKey}
                style={{
                  display: 'inline-block',
                  cursor: isTapped ? 'default' : 'pointer',
                  background: correctTap
                    ? `${T.green}33`
                    : wrongTap
                      ? `${T.red}33`
                      : 'transparent',
                  border: `2px solid ${
                    correctTap ? T.green : wrongTap ? T.red : 'transparent'
                  }`,
                  borderRadius: 8,
                  padding: '0 4px',
                  margin: '0 1px',
                  color: correctTap ? T.greenD : wrongTap ? T.redD : T.ink,
                  textDecoration: wrongTap ? 'line-through' : 'none',
                  transition: 'background 120ms, border-color 120ms',
                  userSelect: 'none',
                  outlineOffset: 2,
                }}
              >
                {t.text}
                {correctTap && ' ✓'}
              </span>
            );
          })}
        </div>

      </div>

      {/* Feedback chip */}
      <div
        style={{
          position: 'absolute',
          left: 14,
          right: 14,
          bottom: 138,
          minHeight: 48,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {feedback && (
          <div
            key={feedback.text}
            style={{
              background:
                feedback.tone === 'good'
                  ? `${T.green}66`
                  : feedback.tone === 'bad'
                    ? `${T.red}66`
                    : 'rgba(255,255,255,0.12)',
              border: `2px solid ${
                feedback.tone === 'good' ? T.green : feedback.tone === 'bad' ? T.red : T.white
              }`,
              borderRadius: 14,
              padding: '8px 14px',
              color: T.white,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 13,
              lineHeight: 1.3,
              textAlign: 'center',
              maxWidth: '100%',
              animation: 'cardIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          >
            {feedback.text}
          </div>
        )}
      </div>

      {/* Continue button */}
      <div style={{ position: 'absolute', bottom: 60, left: 28, right: 28 }}>
        <ChunkyButton
          full
          onClick={next}
          color={allFound ? T.green : T.orange}
          dark={allFound ? T.greenD : T.orangeD}
          style={allFound ? { animation: 'pulseBtn 1.2s ease-in-out infinite' } : undefined}
        >
          {allFound
            ? isLegit
              ? '✓ Continuar'
              : `✓ Siguiente →`
            : i + 1 >= lista.length
              ? 'Terminar →'
              : 'Saltar →'}
        </ChunkyButton>
      </div>

      {showIntro && <IntroOverlay onClose={() => setShowIntro(false)} />}
    </div>
  );
}

function IntroOverlay({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    function onKey(e: KeyboardEvent): void {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onClose();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'rgba(36,31,76,0.78)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        zIndex: 20,
        animation: 'cardIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="intro-title"
        style={{
          width: '100%',
          maxWidth: 320,
          background: T.white,
          border: `3px solid ${T.ink}`,
          borderRadius: 22,
          padding: '18px 18px 16px',
          boxShadow: '0 18px 40px rgba(0,0,0,0.45)',
          textAlign: 'center',
          position: 'relative',
        }}
      >
        <div
          style={{
            width: 96,
            height: 96,
            margin: '-58px auto 4px',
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
              filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.35))',
            }}
          />
        </div>
        <div
          id="intro-title"
          style={{
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 22,
            color: T.ink,
            lineHeight: 1.15,
            marginTop: 6,
          }}
        >
          ¿Cuál es la trampa? 🔍
        </div>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 14,
            color: T.ink2,
            lineHeight: 1.4,
            marginTop: 10,
            textAlign: 'left',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 6 }}>
            <span style={{ fontSize: 18, lineHeight: 1 }}>👆</span>
            <span>
              Toca las <b style={{ color: T.orangeD }}>palabras sospechosas</b> del mensaje.
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 6 }}>
            <span style={{ fontSize: 18, lineHeight: 1 }}>✅</span>
            <span>
              Si aciertas, tu <b style={{ color: T.greenD }}>defensa</b> sube.
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <span style={{ fontSize: 18, lineHeight: 1 }}>⚠️</span>
            <span>
              Si tocas algo seguro, <b style={{ color: T.redD }}>pierdes puntos</b>.
            </span>
          </div>
        </div>
        <div style={{ marginTop: 14 }}>
          <ChunkyButton full onClick={onClose}>
            ¡Vamos! 🚀
          </ChunkyButton>
        </div>
      </div>
    </div>
  );
}
