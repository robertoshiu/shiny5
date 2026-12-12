import Link from "next/link";
import { LogoMark } from "@/components/brand/LogoMark";
import { Button } from "@/components/ui/Button";
import { HEADER_NAV, SECTION_BY_ID } from "@/content/sections";
import { SITE_NAME, UI } from "@/content/site";
import { T } from "@/lib/lang";
import { LangToggle } from "./LangToggle";
import { MobileMenu } from "./MobileMenu";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg">
      <div className="mx-auto flex h-16 max-w-content items-center gap-6 px-6">
        <Link href="/" aria-label={SITE_NAME} className="flex items-center gap-3 text-gold">
          <LogoMark className="h-7 w-auto" />
          <span className="text-small font-bold text-text max-md:hidden">{SITE_NAME}</span>
        </Link>
        <nav aria-label={UI.mainNav.zh} className="max-md:hidden">
          <ul className="flex items-center gap-2 text-small text-text-2">
            {HEADER_NAV.map((id, i) => (
              <li key={id} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden>·</span>}
                <Link href={`/#${id}`} className="transition-colors duration-200 ease-out hover:text-gold"><T s={SECTION_BY_ID[id].navLabel} /></Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-4">
          <LangToggle />
          <MobileMenu />
          <Link href="/present/" prefetch={false} className="text-small text-text-2 transition-colors duration-200 ease-out hover:text-gold max-md:hidden"><T s={UI.presentMode} /></Link>
          <Button href="/#contact" variant="secondary" className="max-md:hidden"><T s={UI.ctaConsult} /></Button>
        </div>
      </div>
    </header>
  );
}
