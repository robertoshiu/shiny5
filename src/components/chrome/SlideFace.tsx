"use client";

import { HeadlineText } from "@/components/ui/HeadlineText";
import { StatGrid } from "@/components/ui/StatGrid";
import { PhaseTimeline } from "@/components/site/delivery/PhaseTimeline";
import { ARCHITECTURE_SUMMARY } from "@/content/architecture";
import { DIRECT_CONTACT } from "@/content/details/contact";
import { slideDetail as technology } from "@/content/details/technology";
import { HERO } from "@/content/hero";
import { PROCESSES } from "@/content/process";
import { deckKicker, type Section } from "@/content/sections";
import { STAT_GROUPS } from "@/content/stats";
import { useT } from "@/lib/lang";

export function SlideFace({ section }: { section: Section }) {
  const t = useT();
  const body = (() => {
    switch (section.id) {
      case "hero":
        return (<><p className="text-h3-m md:text-h3 text-text"><HeadlineText s={HERO.headline} /></p><div className="mt-6"><StatGrid ids={STAT_GROUPS.hero} /></div></>);
      case "architecture":
        return <p className="text-body-m md:text-body text-text-2">{t(ARCHITECTURE_SUMMARY)}</p>;
      case "process":
        return <ul className="grid grid-cols-2 gap-2 text-small text-text">{PROCESSES.map((p) => <li key={p.id}>{t(p.title)}</li>)}</ul>;
      case "outcomes":
        return <StatGrid ids={STAT_GROUPS.outcomesFace} />;
      case "delivery":
        return <PhaseTimeline variant="compact" />;
      case "technology":
        return <p className="text-body-m md:text-body text-text-2">{t(technology.lede!)}</p>;
      case "contact":
        return (<dl className="grid gap-2 text-small">{DIRECT_CONTACT.slice(0, 2).map((c) => (<div key={c.label.zh}><dt className="text-text-3">{t(c.label)}</dt><dd className="text-text">{t(c.detail)}</dd></div>))}</dl>);
    }
  })();
  return (
    <div className="rounded border border-line bg-surface-1 p-6">
      <p className="font-mono text-kicker-m md:text-kicker text-text-3">{deckKicker(section)}</p>
      <h2 data-present-title className="mt-2 text-h2-m md:text-h2 text-text">{t(section.title)}</h2>
      <div className="mt-6">{body}</div>
    </div>
  );
}
