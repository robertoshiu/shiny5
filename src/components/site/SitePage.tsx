import type { ComponentType } from "react";
import { SECTIONS, type SectionId } from "@/content/sections";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { MobileCtaBar } from "./MobileCtaBar";
import { HeroSection } from "./sections/HeroSection";
import { ArchitectureSection } from "./sections/ArchitectureSection";
import { ProcessSection } from "./sections/ProcessSection";
import { OutcomesSection } from "./sections/OutcomesSection";
import { DeliverySection } from "./sections/DeliverySection";
import { TechnologySection } from "./sections/TechnologySection";
import { ContactSection } from "./sections/ContactSection";

const SECTION_COMPONENTS: Record<SectionId, ComponentType> = {
  hero: HeroSection, architecture: ArchitectureSection, process: ProcessSection, outcomes: OutcomesSection,
  delivery: DeliverySection, technology: TechnologySection, contact: ContactSection,
};

export function SitePage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        {SECTIONS.map(({ id }) => {
          const Section = SECTION_COMPONENTS[id];
          return <Section key={id} />;
        })}
      </main>
      <SiteFooter />
      <MobileCtaBar />
    </>
  );
}
