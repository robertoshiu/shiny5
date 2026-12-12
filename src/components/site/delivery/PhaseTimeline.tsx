import { PHASES } from "@/content/details/delivery";
import { T } from "@/lib/lang";
import { cn } from "@/lib/utils";

/** Four phases only (spec §5.3-5). Labels already read "P1 建廠期 (M1–M6)" etc. — rendered verbatim. */
export function PhaseTimeline({ variant = "section" }: { variant?: "section" | "compact" }) {
  return (
    <ol className={cn("grid gap-4", variant === "section" ? "md:grid-cols-4" : "grid-cols-2")}>
      {PHASES.map((p) => (
        <li key={p.zh} className={cn("border-l border-line-strong pl-4", variant === "section" && "md:border-l-0 md:border-t md:pl-0 md:pt-4")}>
          <p className="text-small font-bold text-text"><T s={p} /></p>
        </li>
      ))}
    </ol>
  );
}
