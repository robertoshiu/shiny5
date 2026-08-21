"use client";

import { useEffect, useRef } from "react";
import { asset } from "@/lib/asset";

interface HomeBackdropProps {
  /** Active only on the home (slide 0) slider view, menu closed. */
  active: boolean;
}

/**
 * Home (Forge) cleanroom backdrop — two-layer parallax stacked between the
 * WebGL canvas (z-0) and the per-slide HUD (z-10):
 *
 *   z-[1] base  — home-hero-cleanroom.webp (MEDIA-PROMPTS §2.1): screen-blended
 *                 corridor plate so the yellow wireframe cluster tool floats
 *                 inside a real yellow-bay aisle.
 *   z-[2] mid   — home-tool-signal-overlay.webp (MEDIA-PROMPTS §2.3): alpha
 *                 signal-flow overlay, normal blend, moves more than the base
 *                 layer under mouse parallax to create a real-photo /
 *                 signal-layer / 3D-wireframe three-layer parallax stack.
 *
 * Both layers stay mounted always and fade via opacity (600ms ease) so
 * nothing pops in/out with the home slide; only `active` drives visibility.
 */
export function HomeBackdrop({ active }: HomeBackdropProps) {
  const baseRef = useRef<HTMLDivElement>(null);
  const midRef = useRef<HTMLDivElement>(null);

  // Mouse parallax — normalized (-1..1) pointer position, eased toward the
  // target each frame (lerp ~0.06) so the layers drift smoothly rather than
  // snapping to the cursor. Only registered while active.
  useEffect(() => {
    if (!active) return;

    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let raf = 0;

    const onMouseMove = (e: MouseEvent) => {
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const tick = () => {
      current.x += (target.x - current.x) * 0.06;
      current.y += (target.y - current.y) * 0.06;

      if (baseRef.current) {
        baseRef.current.style.transform = `translate(${current.x * 6}px, ${current.y * 6}px) scale(1.03)`;
      }
      if (midRef.current) {
        midRef.current.style.transform = `translate(${current.x * 18}px, ${current.y * 18}px) scale(1.03)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMouseMove);
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      cancelAnimationFrame(raf);
    };
  }, [active]);

  return (
    <>
      {/* Base layer — cleanroom corridor plate, screen-blended */}
      <div
        ref={baseRef}
        aria-hidden
        className="fixed inset-0 z-[1] pointer-events-none"
        style={{
          backgroundImage: `url(${asset("/assets/images/home-hero-cleanroom.webp")})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          mixBlendMode: "screen",
          opacity: active ? 0.28 : 0,
          transition: "opacity 600ms ease",
        }}
      />

      {/* Mid layer — alpha signal-flow overlay, normal blend */}
      <div
        ref={midRef}
        aria-hidden
        className="fixed inset-0 z-[2] pointer-events-none"
        style={{
          backgroundImage: `url(${asset("/assets/images/home-tool-signal-overlay.webp")})`,
          backgroundSize: "cover",
          backgroundPosition: "center bottom",
          opacity: active ? 0.5 : 0,
          transition: "opacity 600ms ease",
        }}
      />
    </>
  );
}
