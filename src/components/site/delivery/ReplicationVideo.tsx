"use client";

import { REPLICATION } from "@/content/details/delivery";
import { asset } from "@/lib/asset";
import { useT } from "@/lib/lang";
import { usePrefersReducedMotion } from "@/lib/motion";

/** Autoplays muted/looped; under prefers-reduced-motion it stays paused and shows controls (DESIGN §6). */
export function ReplicationVideo() {
  const t = useT();
  const reduced = usePrefersReducedMotion();
  const { figure } = REPLICATION;
  return (
    <video
      src={asset(figure.src)}
      poster={asset(figure.poster!)}
      muted
      loop
      playsInline
      autoPlay={!reduced}
      controls={reduced}
      preload="metadata"
      aria-label={t(figure.alt)}
      className="w-full rounded border border-line"
    />
  );
}
