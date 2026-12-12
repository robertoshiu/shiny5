import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Kicker } from "@/components/ui/Kicker";
import { HeadlineText } from "@/components/ui/HeadlineText";
import { StatGrid } from "@/components/ui/StatGrid";
import { HERO } from "@/content/hero";
import { SECTION_BY_ID, siteKicker } from "@/content/sections";
import { UI } from "@/content/site";
import { STAT_GROUPS } from "@/content/stats";
import { asset } from "@/lib/asset";
import { T } from "@/lib/lang";
import { HeroVisual } from "../hero/HeroVisual";

export function HeroSection() {
  const s = SECTION_BY_ID.hero;
  return (
    <section id="hero" data-section="hero" aria-label={s.title.zh} className="bg-bg">
      <div className="mx-auto max-w-content px-6 pb-16 pt-12 md:grid md:grid-cols-12 md:items-center md:gap-12 md:pb-24 md:pt-24">
        <div className="md:col-span-7">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export; logo-metal.webp is 640x250 */}
          <img src={asset("/assets/images/logo-metal.webp")} alt="" aria-hidden width={123} height={48} className="h-12 w-auto" />
          <Kicker className="mt-6">{siteKicker(s)}</Kicker>
          <h1 className="mt-4 max-w-measure text-display-m lg:text-display text-text"><HeadlineText s={HERO.headline} /></h1>
          <p className="mt-6 max-w-measure text-body-m md:text-body text-text-2"><T s={HERO.subtitle} /></p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {HERO.positioning.map((p) => <li key={p.zh}><Chip><T s={p} /></Chip></li>)}
          </ul>
          <div id="hero-cta" className="mt-8 flex flex-wrap gap-3">
            <Button href="/#contact" variant="primary"><T s={UI.ctaConsult} /></Button>
            <Button href="/#architecture" variant="secondary"><T s={UI.ctaArchitecture} /></Button>
          </div>
          <div className="mt-12"><StatGrid ids={STAT_GROUPS.hero} /></div>
        </div>
        <div className="mt-12 md:col-span-5 md:mt-0"><HeroVisual /></div>
      </div>
    </section>
  );
}
