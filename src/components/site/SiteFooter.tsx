import Link from "next/link";
import { SITE_NAME, UI } from "@/content/site";
import { T } from "@/lib/lang";
import { LangToggle } from "./LangToggle";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface-1 pb-20 md:pb-0">
      <div className="mx-auto flex max-w-content flex-wrap items-center gap-6 px-6 py-8 text-small text-text-2">
        <Link href="/careers/" className="hover:text-gold"><T s={UI.careers} /></Link>
        <Link href="/present/" prefetch={false} className="hover:text-gold"><T s={UI.presentMode} /></Link>
        <LangToggle />
        <p className="text-caption text-text-3 md:ml-auto">© {new Date().getFullYear()} {SITE_NAME}</p>
      </div>
    </footer>
  );
}
