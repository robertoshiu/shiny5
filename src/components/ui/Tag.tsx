import type { ReactNode } from "react";

export function Tag({ children }: { children: ReactNode }) {
  return <span className="inline-block rounded border border-gold-line bg-gold-tint px-2 py-[3px] text-caption text-gold">{children}</span>;
}
