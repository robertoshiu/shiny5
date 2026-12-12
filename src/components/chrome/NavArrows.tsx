"use client";

import { cn } from "@/lib/utils";

interface ArrowButtonProps {
  direction: "prev" | "next";
  onClick: () => void;
  /** Hidden (transparent, click-through) at the first/last slide — keep it out of tab order too. */
  disabled?: boolean;
  className?: string;
}

function ArrowButton({ direction, onClick, disabled, className }: ArrowButtonProps) {
  const isPrev = direction === "prev";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={isPrev ? "Previous slide" : "Next slide"}
      disabled={disabled}
      tabIndex={disabled ? -1 : undefined}
      className={cn(
        "pointer-events-auto flex h-[52px] w-[52px] cursor-pointer items-center justify-center rounded border border-line-strong bg-panel-90 p-0 text-text transition-[border-color,opacity] duration-200 ease-out hover:border-gold",
        disabled && "pointer-events-none opacity-0",
        className,
      )}
    >
      <svg
        width="18"
        height="14"
        viewBox="0 0 18 14"
        fill="none"
        aria-hidden="true"
        style={{ transform: isPrev ? "rotate(180deg)" : undefined }}
      >
        <path d="M11 1L17 7L11 13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="1" y1="7" x2="17" y2="7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    </button>
  );
}

interface NavArrowsProps {
  onPrev: () => void;
  onNext: () => void;
  showPrev: boolean;
  showNext: boolean;
}

export function NavArrows({ onPrev, onNext, showPrev, showNext }: NavArrowsProps) {
  return (
    <div className="pointer-events-none fixed bottom-6 right-4 z-10 flex gap-3 md:bottom-12 md:left-12 md:right-auto">
      {/* Prev — hidden on mobile */}
      <ArrowButton direction="prev" onClick={onPrev} disabled={!showPrev} className="max-md:hidden" />
      <ArrowButton direction="next" onClick={onNext} disabled={!showNext} />
    </div>
  );
}
