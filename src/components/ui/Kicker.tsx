import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Content must be English / digits only (kicker is weight 500, which Chinese must not use). */
export function Kicker({ className, children }: { className?: string; children: ReactNode }) {
  return <p className={cn("font-mono uppercase text-kicker-m md:text-kicker text-text-3", className)}>{children}</p>;
}
