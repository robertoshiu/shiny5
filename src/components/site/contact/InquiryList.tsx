"use client";

import { Card } from "@/components/ui/Card";
import { INQUIRY_TYPES } from "@/content/details/contact";
import { CONTACT_EMAIL, UI } from "@/content/site";
import { useT } from "@/lib/lang";

/** Inquiry types that address a fab get "類型｜貴廠名稱" as the subject (plan §4 D10). */
const FAB_FACING = new Set(["建置規劃", "技術諮詢", "供應商協調"]);

export function InquiryList() {
  const t = useT();
  return (
    <ul className="grid gap-6 md:grid-cols-2">
      {INQUIRY_TYPES.map((it) => {
        const subject = FAB_FACING.has(it.term.zh) ? `${t(it.term)}｜${t(UI.fabName)}` : t(it.term);
        return (
          <li key={it.term.zh}>
            <Card className="flex h-full flex-col gap-3">
              <h4 className="text-h3-m md:text-h3 text-text">{t(it.term)}</h4>
              <p className="text-small text-text-2">{t(it.desc)}</p>
              {it.tag && <p className="text-caption text-text-3">{t(it.tag)}</p>}
              <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`} className="mt-auto text-small text-gold underline-offset-4 hover:underline">
                {CONTACT_EMAIL}
              </a>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
