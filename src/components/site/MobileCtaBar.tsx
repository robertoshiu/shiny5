"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { UI } from "@/content/site";
import { T } from "@/lib/lang";
import { cn } from "@/lib/utils";

export function MobileCtaBar() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const target = document.getElementById("hero-cta");
    if (!target) return;
    const io = new IntersectionObserver(([e]) => setVisible(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(target);
    return () => io.disconnect();
  }, []);
  return (
    <div data-mobile-cta data-visible={visible} aria-hidden={!visible} inert={!visible}
      className={cn("fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface-1 p-3 transition-transform duration-200 ease-out motion-reduce:transition-none md:hidden", visible ? "translate-y-0" : "translate-y-full")}>
      <Button href="/#contact" variant="primary" className="w-full"><T s={UI.ctaConsult} /></Button>
    </div>
  );
}
