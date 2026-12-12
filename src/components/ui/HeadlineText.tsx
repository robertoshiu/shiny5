"use client";

import type { I18n } from "@/content/detailTypes";
import { useT } from "@/lib/lang";

/**
 * Renders a headline that may break only after its first full-width comma: each half is an
 * inline-block, so the line can wrap between them but never inside a word. Text without a
 * comma (English) renders unchanged. The accessible text is the full sentence.
 */
export function HeadlineText({ s }: { s: I18n }) {
  const text = useT()(s);
  const i = text.indexOf("，");
  if (i < 0) return <>{text}</>;
  return (
    <>
      <span className="inline-block whitespace-nowrap">{text.slice(0, i + 1)}</span>
      <span className="inline-block whitespace-nowrap">{text.slice(i + 1)}</span>
    </>
  );
}
