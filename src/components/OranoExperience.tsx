"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type Experience from "@/experience/Experience";
import ExperienceCanvas from "./ExperienceCanvas";
import { SCENES, type ExperienceOptions } from "@/experience/config";
import { HeroLanding } from "./chrome/HeroLanding";
import { Header } from "./chrome/Header";
import { Counter } from "./chrome/Counter";
import { SlideFace } from "./chrome/SlideFace";
import { EnterButton } from "./chrome/EnterButton";
import { NavArrows } from "./chrome/NavArrows";
import { Footer } from "./chrome/Footer";
import { DeckIndex } from "./chrome/DeckIndex";
import { useIdle } from "./chrome/useIdle";
import { useAudio } from "./chrome/audio/useAudio";
import { InspectPanel } from "./chrome/InspectPanel";
import { HomeBackdrop } from "./chrome/HomeBackdrop";
import { DETAILS } from "@/content/details";
import { SECTIONS } from "@/content/sections";

const DECK_OPTIONS: ExperienceOptions = {
  scenes: SECTIONS.map((s) => SCENES[s.deckModel]),
  keyboard: true,
  postFx: true,
  sizing: "viewport",
};
const TOTAL = SECTIONS.length;

/**
 * Top-level interactive composite for the Orano "Innovation Slider".
 *
 * Owns the state machine and bridges the React chrome ↔ the vanilla WebGL
 * engine. The engine is the source of truth for the active slide (keyboard
 * arrows live inside it); we observe it via `onChange` and drive it via
 * goTo/next/prev/enterFocus/openMenu/closeMenu.
 *
 *   phase: 'loading' → (HeroLanding CTA click) → 'slider'
 *   slideIndex: 0..N   (mirrors engine.currentIndex, synced through onChange)
 *   menuOpen:   full-screen slide index overlay
 *   soundOn:    audio starts muted (spec §7.6); footer waveform toggles it
 *   focused:    INSPECT/BACK camera-swing toggle
 *
 * Stacking: canvas z-0 · slide HUD z-10 · header + footer z-20 ·
 *           inspect panel + index overlay z-40 (above the HUD, so their close
 *           controls are never covered) · hero landing z-50.
 */
export default function OranoExperience() {
  const expRef = useRef<Experience | null>(null);
  const [phase, setPhase] = useState<"loading" | "slider">("loading");
  const [slideIndex, setSlideIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [progress, setProgress] = useState(0);
  const [focused, setFocused] = useState(false);
  const focusedRef = useRef(false);
  const menuOpenRef = useRef(false);
  const escapeRef = useRef<() => void>(() => {});
  const idle = useIdle(3000, phase === "slider") && !menuOpen;

  // Audio manager — keep a fresh ref so engine/event callbacks always read the
  // latest (mute-aware) `play`, not a stale closure captured at construction.
  const audio = useAudio();
  const audioRef = useRef(audio);
  useEffect(() => {
    audioRef.current = audio;
  });

  // ---- Engine hookup: observe slide changes (covers keyboard nav too) and
  //      mirror the engine's real asset-load progress into the hero landing.
  //      Progress covers slide 0's critical set only; the other slides stream in
  //      lazily once the slider is up, so returning to the hero later shows an
  //      already-complete bar and an immediately-enabled CTA. ----
  const handleReady = useCallback((exp: Experience) => {
    expRef.current = exp;
    // phase is always "loading" at engine-ready time, so the hero landing
    // fully covers the canvas — skip the GPU draw until it's dismissed.
    exp.renderPaused = true;
    exp.onProgress = setProgress;
    setProgress(exp.progress); // in case anything settled before we hooked up
    exp.onChange = (i: number) => {
      setSlideIndex(i);
      setFocused(false);
      audioRef.current.play("transition");
    };
    exp.onEscape = () => escapeRef.current();
  }, []);

  // ---- Pause GPU draw while the opaque hero landing covers the canvas ----
  useEffect(() => {
    if (expRef.current) expRef.current.renderPaused = phase !== "slider";
  }, [phase]);

  // ---- HeroLanding CTA: enter experience on user gesture, start audio ----
  const handleEnterExperience = useCallback(() => {
    setPhase("slider");
    // Now that the world is on screen, warm the neighbouring slides in the background.
    expRef.current?.startIdlePrefetch();
    audioRef.current.setAmbient("ambientUnder");
    audioRef.current.play("woosh");
  }, []);

  // ---- Keep real audio mute in sync with the soundOn toggle ----
  useEffect(() => {
    audioRef.current.setMuted(!soundOn);
  }, [soundOn]);

  // ---- Focus toggle: INSPECT ↔ BACK ----
  const handleToggleFocus = useCallback(() => {
    if (!focused) {
      expRef.current?.enterFocus();
      audioRef.current.play("click");
      setFocused(true);
    } else {
      expRef.current?.exitFocus();
      audioRef.current.play("woosh");
      setFocused(false);
    }
  }, [focused]);

  // ---- Return to home: exit focus + menu, then back to hero landing ----
  const handleReturnHome = useCallback(() => {
    setFocused(false);
    expRef.current?.exitFocus();
    setMenuOpen(false);
    expRef.current?.closeMenu?.();
    setPhase("loading");
    expRef.current?.goTo(0);
    setSlideIndex(0);
    audioRef.current.play("woosh");
  }, []);

  // ---- Chrome → engine wiring ----
  const handlePrev = useCallback(() => {
    expRef.current?.prev();
    audioRef.current.play("click");
  }, []);

  const handleNext = useCallback(() => {
    expRef.current?.next();
    audioRef.current.play("click");
  }, []);

  const openMenu = useCallback(() => {
    setMenuOpen(true);
    expRef.current?.openMenu();
    audioRef.current.play("click");
    audioRef.current.setAmbient("ambientDefault");
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    expRef.current?.closeMenu();
    audioRef.current.play("click");
    audioRef.current.setAmbient("ambientUnder");
  }, []);

  const handleSelectSlide = useCallback((index: number) => {
    expRef.current?.goTo(index);
    setSlideIndex(index);
    audioRef.current.play("click");
    setMenuOpen(false);
    expRef.current?.closeMenu();
    setFocused(false);
  }, []);

  const toggleSound = useCallback(() => setSoundOn((on) => !on), []);

  // Esc (engine only forwards it while the panel or the index is open): index first, then inspect.
  useEffect(() => {
    focusedRef.current = focused;
    menuOpenRef.current = menuOpen;
    escapeRef.current = () => {
      if (menuOpenRef.current) closeMenu();
      else if (focusedRef.current) handleToggleFocus();
    };
  }, [focused, menuOpen, closeMenu, handleToggleFocus]);

  // Return focus to the index trigger once the index closes.
  const wasMenuOpen = useRef(false);
  useEffect(() => {
    if (wasMenuOpen.current && !menuOpen) {
      document.querySelector<HTMLElement>("[data-present-index-trigger]")?.focus();
    }
    wasMenuOpen.current = menuOpen;
  }, [menuOpen]);

  const section = SECTIONS[slideIndex];
  const detail = DETAILS[section.id];

  const hudClass = `transition-[opacity,visibility] duration-200 ${idle ? "invisible opacity-0" : "opacity-100"}`;

  return (
    <div className={idle ? "cursor-none" : undefined}>
      {/* WebGL world — fixed inset-0 z-0, behind everything */}
      <ExperienceCanvas options={DECK_OPTIONS} onReady={handleReady} />

      {/* Home (Forge) cleanroom backdrop — two-layer parallax under the HUD so
          the yellow wireframe cluster tool floats inside a real yellow-bay
          aisle. Fades with the home slide. */}
      <HomeBackdrop active={phase === "slider" && slideIndex === 0 && !menuOpen} />

      {/* Hero landing screen (z-50) — replaces the old Loader UI.
          Kept mounted always (visibility-toggled) so its WebGL particle context
          survives entering/returning instead of being rebuilt each time. */}
      <HeroLanding
        onEnter={handleEnterExperience}
        progress={progress}
        visible={phase === "loading"}
      />

      {phase === "slider" && (
        <>
          {/* ---- Per-slide HUD (z-10) — hidden while the index is open ---- */}
          {!menuOpen && (
            <div className="pointer-events-none fixed inset-0 z-10">
              <div className={hudClass}>{!focused && <Counter current={slideIndex} total={TOTAL} />}</div>

              {/* Slide face + INSPECT. Mobile: bottom, above the nav row. Desktop: top-right. */}
              <div className="pointer-events-none fixed bottom-24 left-6 right-6 z-10 md:bottom-auto md:left-auto md:right-12 md:top-28 md:w-[440px]">
                <div className={hudClass}>
                  {/* Face fades out when focused so the swung-in model is unobstructed */}
                  <div
                    style={{
                      opacity: focused ? 0 : 1,
                      visibility: focused ? "hidden" : "visible",
                      transition: "opacity 400ms ease, visibility 400ms",
                      pointerEvents: focused ? "none" : "auto",
                    }}
                  >
                    {/* key remounts the face for each slide */}
                    <SlideFace key={slideIndex} section={section} />
                  </div>
                  {detail && (
                    // Below lg the open inspect panel covers this button; the panel's × / Esc close it.
                    <div className={focused ? "max-lg:hidden" : undefined}>
                      <EnterButton
                        focused={focused}
                        onToggle={handleToggleFocus}
                        onHover={() => audioRef.current.play("pushButton")}
                      />
                    </div>
                  )}
                </div>
              </div>

              {!focused && (
                <div className={hudClass}>
                  <NavArrows
                    onPrev={handlePrev}
                    onNext={handleNext}
                    showPrev={slideIndex > 0}
                    showNext={slideIndex < TOTAL - 1}
                  />
                </div>
              )}
            </div>
          )}

          {/* ---- Inspect detail panel (left, z-40 internal) — foreground when focused.
                  Rendered bare (no full-screen wrapper) so the right side stays
                  clickable — otherwise a transparent inset-0 layer swallowed the
                  BACK/返回 button's clicks. ---- */}
          {focused && detail && (
            <InspectPanel
              detail={detail}
              onClose={handleToggleFocus}
            />
          )}

          {/* ---- Slide index overlay (z-40) ---- */}
          {menuOpen && <DeckIndex onSelect={handleSelectSlide} onClose={closeMenu} />}

          {/* ---- Header + Footer (z-20) — below the panel / index so their close controls stay reachable ---- */}
          {/* Stays mounted under the index so focus can return to its trigger; invisible also drops it from tab order. */}
          <div className={`${hudClass} ${menuOpen ? "invisible" : ""} ${focused ? "max-md:invisible" : ""}`}>
            <Header onOpenMenu={openMenu} hidden={focused} />
            <Footer
              soundOn={soundOn}
              onSoundToggle={toggleSound}
              onReturnHome={handleReturnHome}
            />
          </div>
        </>
      )}
    </div>
  );
}
