"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/lib/motion";

export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "hidden" | "shown">("idle");
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    let first = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setState(first ? "idle" : "shown");
          io.disconnect();
        } else if (first) {
          setState("hidden");
        }
        first = false;
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);
  return (
    <div ref={ref} data-reveal={state} className={cn("transition-[opacity,transform] duration-[600ms] ease-out motion-reduce:transition-none", state === "hidden" && !reduced && "translate-y-4 opacity-0", className)}>
      {children}
    </div>
  );
}
