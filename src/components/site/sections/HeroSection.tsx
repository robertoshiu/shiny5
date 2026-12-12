import { HERO } from "@/content/hero";
import { SECTION_BY_ID } from "@/content/sections";
import { T } from "@/lib/lang";

export function HeroSection() {
  return (
    <section id="hero" data-section="hero" aria-label={SECTION_BY_ID.hero.title.zh} className="bg-bg">
      <div className="mx-auto max-w-content px-6 py-16 md:py-24">
        <h1 className="max-w-measure text-display-m md:text-display text-text"><T s={HERO.headline} /></h1>
      </div>
    </section>
  );
}
