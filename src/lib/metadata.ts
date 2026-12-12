import type { Metadata } from "next";
import { SITE_NAME } from "@/content/site";

export const SITE_URL = "https://robertoshiu.github.io/shiny5";

/** Per-route title/description/canonical/og (spec §7.2). openGraph is replaced, not merged, by child routes, so it is complete here. */
export function pageMetadata({ path, title, description }: { path: string; title: string; description: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: SITE_NAME, locale: "zh_TW", type: "website" },
  };
}
