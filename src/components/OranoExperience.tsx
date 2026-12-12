"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type Experience from "@/experience/Experience";
import ExperienceCanvas from "./ExperienceCanvas";
import { setLang as storeLang, useLang } from "@/lib/lang";
import { SCENES, type ExperienceOptions } from "@/experience/config";
import { HeroLanding } from "./chrome/HeroLanding";
import { Header } from "./chrome/Header";
import { Counter } from "./chrome/Counter";
import { GlitchTitle } from "./chrome/GlitchTitle";
import { Description } from "./chrome/Description";
import { EnterButton } from "./chrome/EnterButton";
import { NavArrows } from "./chrome/NavArrows";
import { Footer } from "./chrome/Footer";
import { CircularMenu } from "./chrome/CircularMenu";
import { useAudio } from "./chrome/audio/useAudio";
import { InspectPanel } from "./chrome/InspectPanel";
import { HomeBackdrop } from "./chrome/HomeBackdrop";
import { DETAILS } from "@/content/details";
import { SECTIONS, deckKicker } from "@/content/sections";
import { UI } from "@/content/site";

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
 *   menuOpen:   circular "Live the experiences" menu
 *   soundOn:    audio starts muted; footer waveform toggles it
 *   focused:    INSPECT/BACK camera-swing toggle
 *   lang:       "中" | "EN" — single source of truth for UI language
 *
 * Stacking: canvas z-0 · slide HUD z-10 · circular menu z-40 ·
 *           header + footer z-50 (kept above the menu scrim) · hero landing z-50.
 */
export default function OranoExperience() {
  const expRef = useRef<Experience | null>(null);
  const [phase, setPhase] = useState<"loading" | "slider">("loading");
  const [slideIndex, setSlideIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [progress, setProgress] = useState(0);
  const lang: "中" | "EN" = useLang() === "en" ? "EN" : "中";
  const setLang = useCallback((l: "中" | "EN") => storeLang(l === "EN" ? "en" : "zh"), []);
  const [focused, setFocused] = useState(false);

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
  }, []);

  // ---- Pause GPU draw while the opaque hero landing covers the canvas ----
  useEffect(() => {
    if (expRef.current) expRef.current.renderPaused = phase !== "slider";
  }, [phase]);

  // ---- HeroLanding CTA: enter experience on user gesture, start audio ----
  const handleEnterExperience = useCallback(() => {
    setPhase("slider");
    setSoundOn(true);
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

  const section = SECTIONS[slideIndex];
  const detail = DETAILS[section.id];

  return (
    <>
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
        lang={lang}
        onLangChange={setLang}
        onEnter={handleEnterExperience}
        progress={progress}
        visible={phase === "loading"}
      />

      {phase === "slider" && (
        <>
          {/* ---- Per-slide HUD (z-10) — hidden while the menu is open ---- */}
          {!menuOpen && (
            <div className="fixed inset-0 z-10 pointer-events-none">
              {!focused && <Counter current={slideIndex} total={TOTAL} />}

              {/* Right-column block: title + description + ENTER.
                  Mobile: lower-left. Desktop (md+): ~55% / top 296px. */}
              <div
                className="
                  fixed pointer-events-none
                  left-6 bottom-[200px] w-[calc(100vw-48px)]
                  md:left-[55%] md:top-[296px] md:bottom-auto md:w-[400px]
                "
              >
                {/* Title + description fade out when focused so swung-in model is unobstructed */}
                <div
                  style={{
                    opacity: focused ? 0 : 1,
                    transition: "opacity 400ms ease",
                    pointerEvents: focused ? "none" : undefined,
                  }}
                >
                  {/* key forces remount → the glitch reveal replays per slide */}
                  <GlitchTitle key={slideIndex} title={section.kicker} />
                  <Description
                    text={lang === "中" ? section.title.zh : section.title.en || section.title.zh}
                    kicker={deckKicker(section)}
                  />
                </div>

                <div className="pointer-events-auto">
                  <EnterButton
                    focused={focused}
                    onToggle={handleToggleFocus}
                    onHover={() => audioRef.current.play("pushButton")}
                    lang={lang}
                  />
                </div>
              </div>

              {!focused && (
                <NavArrows
                  onPrev={handlePrev}
                  onNext={handleNext}
                  showPrev={slideIndex > 0}
                  showNext={slideIndex < TOTAL - 1}
                />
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
              lang={lang}
              onClose={handleToggleFocus}
            />
          )}

          {/* ---- Circular "Live the experiences" menu (z-40) ---- */}
          {menuOpen && (
            <CircularMenu onSelect={handleSelectSlide} onClose={closeMenu} />
          )}

          {/* ---- Header + Footer (z-50) — always above the menu scrim ---- */}
          <div className="relative z-50">
            <Header
              menuOpen={menuOpen}
              onOpenMenu={openMenu}
              onCloseMenu={closeMenu}
              headerLabel={lang === "中" ? UI.presentTagline.zh : UI.presentTagline.en}
              menuLabel={lang === "中" ? UI.presentMenuLabel.zh : UI.presentMenuLabel.en}
              hideLabel={focused}
            />
          </div>
          <div className="relative z-50">
            <Footer
              soundOn={soundOn}
              onSoundToggle={toggleSound}
              lang={lang}
              onLangChange={setLang}
              onReturnHome={handleReturnHome}
            />
          </div>
        </>
      )}
    </>
  );
}
