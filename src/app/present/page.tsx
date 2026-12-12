import type { Metadata } from "next";
import OranoExperience from "@/components/OranoExperience";
import { pageMetadata } from "@/lib/metadata";
import { HERO } from "@/content/hero";
import { SITE_NAME, UI } from "@/content/site";

export const metadata: Metadata = pageMetadata({ path: "/present/", title: `${UI.presentMode.zh} — ${SITE_NAME}`, description: HERO.subtitle.zh });

export default function PresentPage() {
  return (
    <div className="present-root">
      <OranoExperience />
    </div>
  );
}
