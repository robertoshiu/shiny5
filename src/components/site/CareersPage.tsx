"use client";

import { Card } from "@/components/ui/Card";
import { Kicker } from "@/components/ui/Kicker";
import { StatGrid } from "@/components/ui/StatGrid";
import { Tag } from "@/components/ui/Tag";
import { buttonClass } from "@/components/ui/Button";
import { slideDetail as careers } from "@/content/details/careers";
import type { DetailBlock } from "@/content/detailTypes";
import { CONTACT_EMAIL, UI } from "@/content/site";
import { asset } from "@/lib/asset";
import { T, useT } from "@/lib/lang";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

function Block({ block }: { block: DetailBlock }) {
  switch (block.kind) {
    case "cards":
      return (
        <ul className="grid gap-6 md:grid-cols-2">
          {block.items.map((item) => (
            <li key={item.title.zh}>
              <Card className="h-full">
                <h3 className="text-h3-m md:text-h3 text-text"><T s={item.title} /></h3>
                <p className="mt-3 text-small text-text-2"><T s={item.body} /></p>
                {item.tag && <div className="mt-4"><Tag><T s={item.tag} /></Tag></div>}
              </Card>
            </li>
          ))}
        </ul>
      );
    case "defs":
      return (
        <dl className="grid gap-6">
          {block.items.map((item) => (
            <div key={item.term.zh} className="border-t border-line pt-4">
              <dt className="text-h3-m md:text-h3 text-text"><T s={item.term} /></dt>
              <dd className="mt-2 text-small text-text-2"><T s={item.desc} /></dd>
              {item.tag && <dd className="mt-3"><Tag><T s={item.tag} /></Tag></dd>}
            </div>
          ))}
        </dl>
      );
    case "stats":
      return <StatGrid ids={block.ids} />;
    default:
      return null;
  }
}

export function CareersPage() {
  const t = useT();
  return (
    <>
      <SiteHeader />
      <main id="main">
        <div className="mx-auto max-w-content px-6 py-16 md:py-24">
          <h1 className="text-display-m md:text-display text-text"><T s={UI.careers} /></h1>
          <p className="mt-6 max-w-[36em] text-body-m md:text-body text-text-2"><T s={careers.lede!} /></p>
          {careers.sections.map((section, index) => (
            <section key={section.heading.zh} className="mt-16 md:mt-24">
              {section.kicker && <Kicker>{section.kicker}</Kicker>}
              <h2 className="mt-3 text-h2-m md:text-h2 text-text"><T s={section.heading} /></h2>
              <div className="mt-8 md:mt-12">
                {section.figure && (
                  // eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer
                  <img
                    src={asset(section.figure.src)}
                    srcSet={
                      section.figure.srcSmall
                        ? `${asset(section.figure.srcSmall)} 640w, ${asset(section.figure.src)} ${section.figure.srcWidth}w`
                        : undefined
                    }
                    // figure is w-full in max-w-content (75rem = 1200px) minus px-6 (24px per side)
                    sizes={section.figure.srcSmall ? "(min-width: 1248px) 1152px, calc(100vw - 48px)" : undefined}
                    alt={t(section.figure.alt)}
                    loading={index === 0 ? "eager" : "lazy"}
                    fetchPriority={index === 0 ? "high" : undefined}
                    decoding="async"
                    className="mb-8 block w-full rounded border border-line"
                  />
                )}
                <Block block={section.block} />
              </div>
            </section>
          ))}
          <div className="mt-16 md:mt-24">
            <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("招募")}`} className={buttonClass("secondary")}>{CONTACT_EMAIL}</a>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
