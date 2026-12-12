"use client";

import { buttonClass } from "@/components/ui/Button";
import { useLang } from "@/lib/lang";

interface EnterButtonProps {
  focused: boolean;
  onToggle: () => void;
  onHover?: () => void;
}

export function EnterButton({ focused, onToggle, onHover }: EnterButtonProps) {
  const zh = useLang() === "zh";
  const label = focused ? (zh ? "返回" : "BACK") : zh ? "近觀" : "INSPECT";
  const ariaLabel = focused ? "Return from inspect" : "Inspect model";

  return (
    <button
      type="button"
      data-present-inspect
      onClick={onToggle}
      onMouseEnter={onHover}
      aria-label={ariaLabel}
      className={buttonClass("primary", "pointer-events-auto mt-4 cursor-pointer")}
    >
      {label}
    </button>
  );
}
