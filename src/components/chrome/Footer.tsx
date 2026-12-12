"use client";

import { useState } from "react";
import { Logo } from "./Logo";
import { LangToggle } from "@/components/site/LangToggle";
import { asset } from "@/lib/asset";

// ---- 6-bar animated waveform sound toggle ----
const BAR_DURATIONS = [0.7, 1.0, 0.65, 0.9, 0.55, 0.8]; // seconds per bar
const BAR_DELAYS = [0, 0.15, 0.08, 0.22, 0.05, 0.18]; // offset start
const BAR_HEIGHTS = [14, 20, 10, 22, 12, 18]; // max height px

interface SoundToggleProps {
  on: boolean;
  onToggle: () => void;
}

function SoundToggle({ on, onToggle }: SoundToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={on ? "Mute sound" : "Unmute sound"}
      className="pointer-events-auto flex h-10 cursor-pointer items-end gap-[3px] rounded bg-panel-90 px-3 py-2"
    >
      {BAR_HEIGHTS.map((h, i) => (
        <span
          key={i}
          className={`block w-[3px] rounded-[1px] transition-colors duration-200 ${on ? "bg-gold" : "bg-line-strong"}`}
          style={{
            height: h,
            transformOrigin: "bottom",
            animation: on
              ? `chrome-bar-wave ${BAR_DURATIONS[i]}s ${BAR_DELAYS[i]}s ease-in-out infinite`
              : "none",
            transform: on ? undefined : "scaleY(0.2)",
          }}
        />
      ))}
    </button>
  );
}

interface FooterProps {
  soundOn?: boolean;
  onSoundToggle?: () => void;
}

export function Footer({ soundOn: soundOnProp, onSoundToggle: onSoundToggleProp }: FooterProps) {
  const [internalSoundOn, setInternalSoundOn] = useState(false);

  // Allow external control or internal fallback
  const soundOn = soundOnProp !== undefined ? soundOnProp : internalSoundOn;
  const handleSoundToggle =
    onSoundToggleProp !== undefined ? onSoundToggleProp : () => setInternalSoundOn((v) => !v);

  return (
    <div className="pointer-events-none fixed right-4 top-[72px] z-20 flex items-center gap-3 md:bottom-12 md:right-12 md:top-auto">
      {/* Solid surface: LangToggle's "/" separator is text-3, not allowed on panel-90 */}
      <div className="pointer-events-auto rounded bg-surface-1 px-3 py-2">
        <LangToggle />
      </div>

      <SoundToggle on={soundOn} onToggle={handleSoundToggle} />

      {/* Return to the site homepage — logo only below lg. Plain <a>: a full navigation tears down the WebGL engine and audio. */}
      <a
        href={asset("/")}
        aria-label="Return to ShinyLogic"
        className="pointer-events-auto flex cursor-pointer items-center gap-3 rounded bg-panel-90 px-3 py-1"
      >
        <Logo size={28} />
        <span className="hidden font-mono text-kicker text-text-2 lg:inline">Return to ShinyLogic</span>
      </a>
    </div>
  );
}
