"use client";

import { useEffect, useRef } from "react";
import { REPLICATION } from "@/content/details/delivery";
import { asset } from "@/lib/asset";
import { useT } from "@/lib/lang";
import { usePrefersReducedMotion } from "@/lib/motion";

/** Plays muted/looped once the client confirms no reduced-motion preference (never an autoplay attribute in the static HTML); otherwise stays paused with controls (DESIGN §6). */
export function ReplicationVideo() {
  const t = useT();
  const reduced = usePrefersReducedMotion();
  const { figure } = REPLICATION;
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    // `reduced` still holds the server snapshot during hydration, so ask the browser directly.
    if (reduced || window.matchMedia("(prefers-reduced-motion: reduce)").matches) video.pause();
    else video.play().catch(() => {});
  }, [reduced]);
  return (
    <video
      ref={ref}
      src={asset(figure.src)}
      poster={asset(figure.poster!)}
      muted
      loop
      playsInline
      controls={reduced}
      preload="metadata"
      aria-label={t(figure.alt)}
      className="w-full rounded border border-line"
    />
  );
}
