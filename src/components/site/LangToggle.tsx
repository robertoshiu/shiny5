"use client";

import { setLang, useLang, useT } from "@/lib/lang";
import { UI } from "@/content/site";
import { cn } from "@/lib/utils";

export function LangToggle({ className }: { className?: string }) {
  const lang = useLang();
  const t = useT();
  const item = (l: "en" | "zh", label: string) => (
    <button type="button" data-lang={l} aria-pressed={lang === l} onClick={() => setLang(l)}
      className={cn("text-small transition-colors duration-200 ease-out", lang === l ? "text-text" : "text-text-2 hover:text-gold")}>
      {label}
    </button>
  );
  return (
    <div role="group" aria-label={t(UI.langGroup)} className={cn("flex items-center gap-2", className)}>
      {item("en", "EN")}<span aria-hidden className="text-text-3">/</span>{item("zh", "中")}
    </div>
  );
}
