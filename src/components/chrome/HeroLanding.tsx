'use client';

import { useEffect, useRef, useState } from 'react';
import { HeroParticles } from '@/components/hero/HeroParticles';
import { asset } from '@/lib/asset';

type Lang = '中' | 'EN';

interface HeroLandingProps {
  lang: Lang;
  onLangChange?: (l: Lang) => void;
  onEnter: () => void;
  /** Real engine asset-load progress, 0..1. CTA enables at 1. */
  progress: number;
  /** Kept mounted always; hidden (and particles paused) when the slider is showing. */
  visible?: boolean;
}

const monoFont = "'Spline Sans Mono', monospace";

const CHIPS_ZH = ['≤4hr', '六層架構', '≥95%', '100%'];
const CHIPS_EN = ['≤4hr', 'Six-Layer Architecture', '≥95%', '100%'];

/** No forward movement for this long → show an indeterminate pulse, not a frozen bar. */
const STALL_MS = 8000;

/**
 * Hero landing screen — shown during the loading phase.
 * Replaces the old Loader UI with an immersive espresso-background landing page
 * backed by the WebGL particle-ring engine. A thin progress bar above the CTA
 * tracks the engine's real slide-0 asset load; the CTA stays disabled until it
 * reaches 100%.
 */
export function HeroLanding({
  lang,
  onLangChange,
  onEnter,
  progress,
  visible = true,
}: HeroLandingProps) {
  const isZh = lang === '中';
  const chips = isZh ? CHIPS_ZH : CHIPS_EN;
  const ready = progress >= 1;

  const videoRef = useRef<HTMLVideoElement>(null);

  // Smoothed, strictly non-decreasing mirror of `progress`: the engine reports in
  // byte-sized jumps, the bar eases toward each new target and stops when it lands.
  const displayRef = useRef(0);
  const [displayed, setDisplayed] = useState(0);
  useEffect(() => {
    const target = Math.min(1, Math.max(0, progress));
    if (displayRef.current >= target) return;
    let raf = 0;
    const tick = () => {
      const value = displayRef.current;
      const next = Math.min(target, value + Math.max((target - value) * 0.12, 0.0015));
      displayRef.current = next;
      setDisplayed(next);
      if (next < target) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [progress]);

  // A silently stalled network should read as "still working", not as a dead bar.
  // The mark records the progress value we gave up on; any forward movement makes
  // it stale, so `stalled` clears itself without a second state write.
  const [stallMark, setStallMark] = useState<number | null>(null);
  useEffect(() => {
    if (progress >= 1) return;
    const id = setTimeout(() => setStallMark(progress), STALL_MS);
    return () => clearTimeout(id);
  }, [progress]);
  const stalled = progress < 1 && stallMark === progress;

  // Some browsers don't reliably apply the `muted` prop on mount, so force it
  // imperatively too — autoplay is blocked otherwise.
  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = true;
  }, []);

  // Play while the hero is visible, pause when it's hidden behind the slider.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (visible) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [visible]);

  return (
    <div
      aria-hidden={!visible}
      // Drop the fully-transparent, click-through subtree out of the tab order
      // when hidden behind the slider.
      inert={!visible ? true : undefined}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        background: '#14100D',
        overflow: 'hidden',
        // Stay mounted so the WebGL context survives; just hide + go click-through
        // while the slider is active.
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? 'auto' : 'none',
        transition: 'opacity 600ms ease',
      }}
    >
      {/* Loader plate — MEDIA-PROMPTS §9.3: minimal HUD frame (corner ticks,
          grid, progress track) as the base layer under the video. */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `url(${asset('/assets/images/shared-loader-plate.webp')})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          pointerEvents: 'none',
        }}
      />

      {/* Opening ambience video — MEDIA-PROMPTS §2.4: looping background plate
          behind the particle field, opacity 0.22. */}
      <video
        ref={videoRef}
        src={asset('/assets/home-opening.mp4')}
        muted
        loop
        playsInline
        aria-hidden="true"
        tabIndex={-1}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.3,
          pointerEvents: 'none',
        }}
      />

      {/* Particle background — absolute to fill this container.
          Paused while hidden so we don't render two GL scenes at once. */}
      <HeroParticles active={visible} />

      {/* ---- Lang toggle — top-right corner ---- */}
      {onLangChange && (
        <div
          style={{
            position: 'absolute',
            top: 24,
            right: 28,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            zIndex: 2,
          }}
        >
          {(['EN', '中'] as const).map((l, i, arr) => (
            <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                onClick={() => onLangChange(l)}
                style={{
                  fontFamily: monoFont,
                  fontWeight: 500,
                  fontSize: 12,
                  letterSpacing: '0.15em',
                  color: lang === l ? '#ffffff' : '#6b6b6b',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 0,
                }}
                aria-label={l === 'EN' ? 'Switch to English' : '切換為中文'}
              >
                {l}
              </button>
              {i < arr.length - 1 && (
                <span style={{ color: '#6b6b6b', fontSize: 11 }}>/</span>
              )}
            </span>
          ))}
        </div>
      )}

      {/* ---- Centre content ---- */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 24px',
          zIndex: 1,
        }}
      >
        {/* Subtle radial scrim behind text for legibility over particles */}
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse 65% 55% at 50% 50%, rgba(20,16,13,0.75) 0%, transparent 100%)',
            pointerEvents: 'none',
          }}
        />

        <div
          style={{
            position: 'relative',
            zIndex: 1,
            textAlign: 'center',
            maxWidth: 960,
            width: '100%',
          }}
        >
          {/* Eyebrow */}
          <p
            style={{
              fontFamily: monoFont,
              fontWeight: 500,
              fontSize: 11,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: '#E9C46A',
              margin: 0,
              marginBottom: 20,
            }}
          >
            INTELLIGENT WAFER FAB // SYSTEMS INTEGRATOR
          </p>

          {/* H1 Headline — forced to exactly two lines (each line nowrap so it
              never spills to a third); font scales so both lines fit at any width. */}
          <h1
            style={{
              fontFamily: "'Fraunces', Georgia, serif",
              fontWeight: 900,
              fontSize: 'clamp(1.2rem, 5.5vw, 3.6rem)',
              lineHeight: 1.1,
              color: '#ffffff',
              margin: 0,
              marginBottom: 32,
            }}
          >
            {isZh ? (
              <>
                <span style={{ display: 'block', whiteSpace: 'nowrap' }}>把設備數據，</span>
                <span style={{ display: 'block', whiteSpace: 'nowrap' }}>鍛造成可決策的智能。</span>
              </>
            ) : (
              <>
                <span style={{ display: 'block', whiteSpace: 'nowrap' }}>Forge equipment data</span>
                <span style={{ display: 'block', whiteSpace: 'nowrap' }}>into actionable decisions.</span>
              </>
            )}
          </h1>

          {/* Chips */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 10,
              marginBottom: 36,
            }}
          >
            {chips.map((chip) => (
              <span
                key={chip}
                style={{
                  fontFamily: monoFont,
                  fontWeight: 500,
                  fontSize: 12,
                  letterSpacing: '0.12em',
                  color: '#E9C46A',
                  border: '1px solid rgba(233,196,106,0.35)',
                  borderRadius: 2,
                  padding: '5px 14px',
                  background: 'rgba(233,196,106,0.07)',
                }}
              >
                {chip}
              </span>
            ))}
          </div>

          {/* Primary CTA */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            {/* Bar + CTA share a column so the track is exactly the button's width.
                The block keeps its space after loading and only fades, so the CTA
                never shifts under the cursor. */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: 10 }}>
              <div
                aria-hidden={ready}
                style={{ opacity: ready ? 0 : 1, transition: 'opacity 600ms ease' }}
              >
                <div
                  role="progressbar"
                  aria-label={isZh ? '資源載入進度' : 'Asset loading progress'}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={stalled ? undefined : Math.round(displayed * 100)}
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: 3,
                    background: 'rgba(255,255,255,0.12)',
                    borderRadius: 2,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      left: 0,
                      background: '#E07A5F',
                      ...(stalled
                        ? { width: '35%', animation: 'chrome-loader-sweep 1.4s ease-in-out infinite' }
                        : { width: `${displayed * 100}%` }),
                    }}
                  />
                </div>
                <p
                  style={{
                    fontFamily: monoFont,
                    fontWeight: 500,
                    fontSize: 10,
                    letterSpacing: '0.16em',
                    color: 'rgba(255,255,255,0.38)',
                    margin: '8px 0 0',
                  }}
                >
                  {stalled ? 'LOADING…' : `LOADING ${Math.round(displayed * 100)}%`}
                </p>
              </div>

              <button
                onClick={ready ? onEnter : undefined}
                disabled={!ready}
                style={{
                  fontFamily: monoFont,
                  fontWeight: 600,
                  fontSize: 14,
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: '#ffffff',
                  background: ready ? '#E07A5F' : 'rgba(224,122,95,0.32)',
                  border: 'none',
                  borderRadius: 2,
                  padding: '14px 40px',
                  cursor: ready ? 'pointer' : 'not-allowed',
                  transition: 'background 0.3s ease, opacity 0.3s ease',
                  opacity: ready ? 1 : 0.5,
                }}
                aria-disabled={!ready}
              >
                {isZh ? '進入體驗 →' : 'Enter the experience →'}
              </button>
            </div>

            {/* Hint line */}
            <p
              style={{
                fontFamily: monoFont,
                fontWeight: 400,
                fontSize: 11,
                letterSpacing: '0.14em',
                color: 'rgba(255,255,255,0.32)',
                margin: 0,
              }}
            >
              {isZh ? '點擊進入 · 開啟聲音體驗' : 'Click to enter — sound on'}
            </p>
          </div>
        </div>
      </div>

      {/* ---- HUD: bottom-left ---- */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          bottom: 24,
          left: 28,
          fontFamily: monoFont,
          fontSize: 10,
          letterSpacing: '0.12em',
          color: 'rgba(255,255,255,0.22)',
          pointerEvents: 'none',
          zIndex: 2,
        }}
      >
        X:0720 Y:0450 [REC]
      </div>

      {/* ---- HUD: bottom-right ---- */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          bottom: 24,
          right: 28,
          fontFamily: monoFont,
          fontSize: 10,
          letterSpacing: '0.12em',
          color: 'rgba(255,255,255,0.22)',
          pointerEvents: 'none',
          zIndex: 2,
          textAlign: 'right',
        }}
      >
        顯藝科技 SHINYLOGIC // SYS-v5
      </div>
    </div>
  );
}
