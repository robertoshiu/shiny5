import type { ReactNode } from "react";

export function Chip({ children }: { children: ReactNode }) {
  return <span className="inline-block rounded border border-line px-2 py-[3px] text-caption text-text-2">{children}</span>;
}
