'use client';

import { useEffect, useRef, useState } from 'react';
import { HeroParticles } from '@/components/hero/HeroParticles';
import { asset } from '@/lib/asset';
import { useLang } from '@/lib/lang';
import { usePrefersReducedMotion } from '@/lib/motion';
import { HERO } from '@/content/hero';
import { buttonClass } from '@/components/ui/Button';
import { HeadlineText } from '@/components/ui/HeadlineText';
import { LangToggle } from '@/components/site/LangToggle';

interface HeroLandingProps {
  onEnter: () => void;
  /** Real engine asset-load progress, 0..1. CTA enables at 1. */
  progress: number;
  /** Kept mounted always; hidden (and particles paused) when the slider is showing. */
  visible?: boolean;
}

/** No forward movement for this long → show an indeterminate pulse, not a frozen bar. */
const STALL_MS = 8000;

/**
 * Hero landing screen — shown during the loading phase.
 * Replaces the old Loader UI with an immersive solid-panel landing page
 * backed by the WebGL particle-ring engine. A thin progress bar above the CTA
 * tracks the engine's real slide-0 asset load; the CTA stays disabled until it
 * reaches 100%.
 */
export function HeroLanding({
  onEnter,
  progress,
  visible = true,
}: HeroLandingProps) {
  const isZh = useLang() === 'zh';
  const ready = progress >= 1;

  const videoRef = useRef<HTMLVideoElement>(null);
  const reduced = usePrefersReducedMotion();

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
  // Never an autoplay attribute in the static HTML; under reduced motion it stays
  // paused on the poster/first frame (DESIGN §6). `reduced` still holds the server
  // snapshot during hydration, so ask the browser directly as well.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const noMotion = reduced || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (visible && !noMotion) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [visible, reduced]);

  return (
    <div
      aria-hidden={!visible}
      // Drop the fully-transparent, click-through subtree out of the tab order
      // when hidden behind the slider.
      inert={!visible ? true : undefined}
      className={`fixed inset-0 z-50 overflow-hidden bg-bg transition-opacity duration-[600ms] ease-out ${
        // Stay mounted so the WebGL context survives; just hide + go click-through
        // while the slider is active.
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Opening ambience video — looping background plate behind the particle field. */}
      <video
        ref={videoRef}
        src={asset('/assets/home-opening.mp4')}
        muted
        loop
        playsInline
        aria-hidden="true"
        tabIndex={-1}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
      />

      {/* Particle background — absolute to fill this container.
          Paused while hidden so we don't render two GL scenes at once. */}
      <HeroParticles active={visible} />

      {/* Lang toggle — top-right corner */}
      <div className="absolute right-6 top-6 z-[2] rounded bg-panel-90 px-3 py-2">
        <LangToggle />
      </div>

      {/* Centre content */}
      <div className="absolute inset-0 z-[1] flex flex-col items-center justify-center px-2 md:px-6">
        <div className="w-full max-w-[960px] rounded bg-panel-90 p-4 text-center md:p-8">
          <p className="mb-5 font-mono text-kicker text-text-2">
            INTELLIGENT WAFER FAB // SYSTEMS INTEGRATOR
          </p>

          <h1 className="mb-8 text-balance text-display-m text-text md:text-display"><HeadlineText s={HERO.headline} /></h1>

          {/* Bar + CTA share a column so the track is exactly the button's width.
              The block keeps its space after loading and only fades, so the CTA
              never shifts under the cursor. */}
          <div className="mx-auto flex w-fit flex-col items-stretch gap-3">
            <div
              aria-hidden={ready}
              className={`transition-opacity duration-[600ms] ease-out ${ready ? 'opacity-0' : 'opacity-100'}`}
            >
              <div
                role="progressbar"
                aria-label={isZh ? '資源載入進度' : 'Asset loading progress'}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={stalled ? undefined : Math.round(displayed * 100)}
                className="relative h-[3px] w-full overflow-hidden rounded bg-line"
              >
                <div
                  className="absolute inset-y-0 left-0 bg-gold"
                  style={
                    stalled
                      ? { width: '35%', animation: 'chrome-loader-sweep 1.4s ease-in-out infinite' }
                      : { width: `${displayed * 100}%` }
                  }
                />
              </div>
              <p className="mt-2 text-left font-mono text-caption text-text-2">
                {stalled ? 'LOADING…' : `LOADING ${Math.round(displayed * 100)}%`}
              </p>
            </div>

            <button
              type="button"
              data-present-enter
              onClick={ready ? onEnter : undefined}
              disabled={!ready}
              className={buttonClass(
                'primary',
                `px-10 ${ready ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`,
              )}
            >
              {isZh ? '進入體驗 →' : 'Enter the experience →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
