"use client";

import { useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { CONTACT_EMAIL, UI } from "@/content/site";
import { useT } from "@/lib/lang";

export function CopyEmailButton() {
  const t = useT();
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" className={buttonClass("secondary")}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(CONTACT_EMAIL);
        } catch {
          return;
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}>
      {t(UI.copyEmail)}
      <span aria-live="polite" className="ml-2 text-text-2">{copied ? t(UI.copied) : ""}</span>
    </button>
  );
}
