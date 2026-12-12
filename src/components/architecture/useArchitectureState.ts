"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";
import type { LayerId, ModuleId } from "@/content/architecture";
import { useInView, usePrefersReducedMotion } from "@/lib/motion";

/** Visual / Tab / arrow-key order (spec §6.5 stacking order). */
export const LAYER_ORDER: readonly LayerId[] = ["L5", "L1", "L2", "L3", "L4", "L6"];
/** Auto-advance order (spec §6.4). */
const AUTO_ORDER: readonly LayerId[] = ["L1", "L2", "L3", "L4", "L5", "L6"];
const AUTO_MS = 6000;

export function useArchitectureState(rootRef: RefObject<HTMLElement | null>) {
  const reduced = usePrefersReducedMotion();
  const visible = useInView(rootRef, 0.5);
  const [view, setView] = useState<"layer" | "module">("layer");
  const [layer, setLayer] = useState<LayerId>("L1");
  const [moduleId, setModule] = useState<ModuleId>("compute");
  const [interacted, setInteracted] = useState(false);

  const autoplay = !interacted && !reduced && visible && view === "layer";
  useEffect(() => {
    if (!autoplay) return;
    const id = setInterval(() => setLayer((l) => AUTO_ORDER[(AUTO_ORDER.indexOf(l) + 1) % AUTO_ORDER.length]), AUTO_MS);
    return () => clearInterval(id);
  }, [autoplay]);

  /** Spec §6.2: picking a layer while in module view switches back to layer view. */
  const selectLayer = useCallback((id: LayerId) => {
    setView("layer");
    setLayer(id);
  }, []);

  /** Spec §6.4: the first click, touch or key press inside the diagram stops autoplay for good. */
  const markInteracted = useCallback(() => setInteracted(true), []);

  return {
    view, setView, layer, selectLayer, module: moduleId, setModule,
    autoplay,
    flowing: visible && !reduced,
    /** Call from onPointerDownCapture / onKeyDownCapture / onFocusCapture / onClickCapture on the root. */
    markInteracted,
  };
}
