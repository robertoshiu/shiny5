"use client";

function pad(n: number): string {
  return n.toString().padStart(2, "0");
}

interface CounterProps {
  current: number; // 0-based slide index
  total: number;
}

export function Counter({ current, total }: CounterProps) {
  return (
    <div
      data-present-counter
      className="pointer-events-auto fixed bottom-6 left-4 z-10 rounded bg-panel-90 px-3 py-2 font-mono text-kicker-m md:bottom-12 md:left-[180px] md:text-kicker text-text-2"
    >
      {`${pad(current + 1)} / ${pad(total)}`}
    </div>
  );
}
