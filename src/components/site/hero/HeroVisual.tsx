"use client";

import { useEffect, useRef, useState } from "react";
import type Experience from "@/experience/Experience";
import { HERO_SCENE } from "@/experience/config";
import { asset } from "@/lib/asset";
import { useMediaQuery, usePrefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

const hasWebGL2 = () => {
  const gl = document.createElement("canvas").getContext("webgl2");
  gl?.getExtension("WEBGL_lose_context")?.loseContext(); // release the probe context; the engine creates its own
  return !!gl;
};

/**
 * Static WebP by default (SSR, no-JS, < 768 px, no WebGL2, reduced motion — spec §5.4).
 * Otherwise lazy-loads the engine (separate chunk) with one scene, no keyboard, no post-fx,
 * element sizing, and stops its rAF loop while the hero is off-screen (spec §8-7).
 * During hydration both media hooks still hold their server snapshot (false), so the first
 * effect pass bails on `!wide` and the engine starts only once the real preferences are known.
 */
export function HeroVisual() {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = usePrefersReducedMotion();
  const wide = useMediaQuery("(min-width: 768px)");
  const [mode, setMode] = useState<"static" | "live">("static");
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (reduced || !wide || !hasWebGL2()) return;
    let exp: Experience | null = null;
    let io: IntersectionObserver | null = null;
    let cancelled = false;
    void import("@/experience/Experience").then(({ default: Engine }) => {
      if (cancelled || !canvasRef.current || !boxRef.current) return;
      const engine = new Engine(canvasRef.current, { scenes: [HERO_SCENE], keyboard: false, postFx: false, sizing: "element" });
      exp = engine;
      // A load that settles after teardown must not flip a destroyed engine to live.
      engine.onLoaded = () => {
        if (!cancelled) setMode("live");
      };
      io = new IntersectionObserver((entries) => {
        if (cancelled) return; // an already-queued callback can still run after cleanup
        // Several entries can queue up for the box while the main thread is busy; the last one is current.
        if (entries[entries.length - 1].isIntersecting) engine.resume();
        else engine.pause();
        setRunning(engine.running);
      });
      io.observe(boxRef.current);
    });
    return () => {
      cancelled = true;
      io?.disconnect();
      exp?.destroy();
      setMode("static");
      setRunning(false);
    };
  }, [reduced, wide]);

  // Drop to the still in the same render that narrows the viewport or turns on reduced motion, not after cleanup.
  const live = mode === "live" && wide && !reduced;

  return (
    <div ref={boxRef} data-hero-visual data-mode={live ? "live" : "static"} data-running={running} className="relative mx-auto aspect-square w-full max-w-[560px] bg-bg [mask-image:radial-gradient(closest-side,black_65%,transparent_100%)] [-webkit-mask-image:radial-gradient(closest-side,black_65%,transparent_100%)]">
      {/* eslint-disable-next-line @next/next/no-img-element -- static export; hero-still.webp is 800x800 (rendered by T20) */}
      <img data-hero-still src={asset("/assets/images/hero-still.webp")} alt="" aria-hidden width={800} height={800}
        className={cn("absolute inset-0 h-full w-full object-contain transition-opacity duration-[600ms]", live && "opacity-0")} />
      <canvas ref={canvasRef} aria-hidden className={cn("absolute inset-0 h-full w-full transition-opacity duration-[600ms]", live ? "opacity-100" : "opacity-0")} />
    </div>
  );
}
