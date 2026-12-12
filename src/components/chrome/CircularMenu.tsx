"use client";

import { useState } from "react";
import { SECTIONS, type Section } from "@/content/sections";
import { asset } from "@/lib/asset";
import { color, withAlpha } from "@/theme";

interface CircularMenuProps {
  onSelect: (index: number) => void;
  onClose: () => void;
}

interface MenuRowProps {
  section: Section;
  onSelect: (index: number) => void;
}

function MenuRow({ section, onSelect }: MenuRowProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <li>
      <button
        onClick={() => onSelect(section.order - 1)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 24,
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: "10px 0",
          width: "100%",
          textAlign: "left",
          pointerEvents: "auto",
          outline: "none",
        }}
        aria-label={`Go to ${section.kicker}`}
      >
        {/* Experience title — large grey caps, brightens on hover */}
        <span
          style={{
            fontFamily: "var(--font-blender), 'Arial Narrow', sans-serif",
            fontWeight: 100,
            fontSize: "clamp(36px, 4.5vw, 72px)",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: hovered ? color.text : color["text-3"],
            transition: "color 0.25s ease",
            lineHeight: 1,
          }}
        >
          {section.kicker}
        </span>

        {/* Yellow index number */}
        <span
          style={{
            fontFamily: "var(--font-blender), 'Arial Narrow', sans-serif",
            fontWeight: 500,
            fontSize: "clamp(14px, 1.4vw, 22px)",
            letterSpacing: "0.2em",
            color: color.gold,
            lineHeight: 1,
            minWidth: "2.5ch",
          }}
        >
          {String(section.order).padStart(2, "0")}
        </span>
      </button>
    </li>
  );
}

export function CircularMenu({ onSelect, onClose }: CircularMenuProps) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 40,
        pointerEvents: "auto",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Subtle scrim — lets the blue 3D world show through (click anywhere to close) */}
      <div
        onClick={onClose}
        style={{
          position: "absolute",
          inset: 0,
          background: withAlpha(color.bg, 0.2),
        }}
      />

      {/* Datamosh band — MEDIA-PROMPTS §9.2: glitch strip across the top edge,
          screen-blended over the scrim so the black background disappears and
          only the blue glitch streaks show through. Mounted only while the
          menu itself is (parent renders CircularMenu conditionally on
          menuOpen), so no separate opacity transition is needed here. */}
      <div
        aria-hidden
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          aspectRatio: "2872 / 547",
          backgroundImage: `url(${asset("/assets/images/shared-menu-backdrop.webp")})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          mixBlendMode: "screen",
          pointerEvents: "none",
        }}
      />

      {/* Menu content — sits in the right column (~55% from left, like the slide
          title), vertically centered. Titles left-align; numbers right-align. */}
      <div className="relative flex-1 flex items-center justify-start pl-6 md:pl-[55%] pointer-events-none">
        <ul
          className="w-[calc(100vw-48px)] md:w-[380px]"
          style={{
            listStyle: "none",
            margin: 0,
            padding: 0,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {SECTIONS.map((section) => (
            <MenuRow key={section.id} section={section} onSelect={onSelect} />
          ))}
        </ul>
      </div>
    </div>
  );
}
