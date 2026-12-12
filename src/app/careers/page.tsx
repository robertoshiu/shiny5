import type { Metadata } from "next";
import { CareersPage } from "@/components/site/CareersPage";
import { slideDetail as careers } from "@/content/details/careers";
import { SITE_NAME, UI } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({ path: "/careers/", title: `${UI.careers.zh} — ${SITE_NAME}`, description: careers.lede!.zh });

export default function Page() {
  return <CareersPage />;
}
