import type { ReactNode } from "react";
import { SECTION_BY_ID, siteKicker, type SectionId } from "@/content/sections";
import { T } from "@/lib/lang";
import { Kicker } from "@/components/ui/Kicker";
import { Reveal } from "@/components/ui/Reveal";

export function SectionShell({ id, children }: { id: Exclude<SectionId, "hero">; children?: ReactNode }) {
  const s = SECTION_BY_ID[id];
  return (
    <section id={id} data-section={id} aria-labelledby={`${id}-title`} className={`scroll-mt-16 py-16 md:py-24 ${s.order % 2 === 0 ? "bg-surface-1" : "bg-bg"}`}>
      <div className="mx-auto max-w-content px-6">
        <Kicker>{siteKicker(s)}</Kicker>
        <h2 id={`${id}-title`} className="mt-3 text-h2-m md:text-h2 text-text"><T s={s.title} /></h2>
        {children && <Reveal className="mt-8 md:mt-12">{children}</Reveal>}
      </div>
    </section>
  );
}
