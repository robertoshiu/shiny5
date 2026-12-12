import type { ReactNode } from "react";
import { COMPUTE, ENGINES, MES_MODULES, NETWORK, STANDARDS, slideDetail } from "@/content/details/technology";
import { UI } from "@/content/site";
import { T } from "@/lib/lang";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Tag";
import { SectionShell } from "../SectionShell";

const [, COMPUTE_SEC, ENGINES_SEC, MES_SEC, NETWORK_SEC] = slideDetail.sections;

const CARDS: { key: string; heading: typeof COMPUTE_SEC.heading; body: ReactNode }[] = [
  {
    key: "compute",
    heading: COMPUTE_SEC.heading,
    body: (
      <dl className="space-y-4">
        {COMPUTE.map((d) => (
          <div key={d.term.zh}>
            <dt className="text-body text-text"><T s={d.term} /></dt>
            <dd className="text-small text-text-2"><T s={d.desc} /></dd>
          </div>
        ))}
      </dl>
    ),
  },
  {
    key: "network",
    heading: NETWORK_SEC.heading,
    body: (
      <ul className="space-y-5">
        {NETWORK.map((n) => (
          <li key={n.title.zh}>
            <p className="text-body text-text"><T s={n.title} /></p>
            <p className="mt-1 text-small text-text-2"><T s={n.body} /></p>
            {n.tag && <div className="mt-2"><Tag><T s={n.tag} /></Tag></div>}
          </li>
        ))}
      </ul>
    ),
  },
  {
    key: "mes",
    heading: MES_SEC.heading,
    body: (
      <ul className="space-y-2">
        {MES_MODULES.map((m) => (
          <li key={m.zh} className="text-small text-text-2"><T s={m} /></li>
        ))}
      </ul>
    ),
  },
  {
    key: "engines",
    heading: ENGINES_SEC.heading,
    body: (
      <ul className="space-y-5">
        {ENGINES.map((e) => (
          <li key={e.term.zh}>
            <p className="text-body text-text"><T s={e.term} /></p>
            <p className="mt-1 text-small text-text-2"><T s={e.desc} /></p>
            {e.tag && <div className="mt-2"><Tag><T s={e.tag} /></Tag></div>}
          </li>
        ))}
      </ul>
    ),
  },
];

export function TechnologySection() {
  return (
    <SectionShell id="technology">
      <div className="grid gap-6 max-md:hidden md:grid-cols-2">
        {CARDS.map((c) => (
          <Card key={c.key}>
            <h3 className="mb-4 text-h3 text-text"><T s={c.heading} /></h3>
            {c.body}
          </Card>
        ))}
      </div>
      <div className="md:hidden">
        {CARDS.map((c, i) => (
          <details key={c.key} open={i === 0} className="border-b border-line py-4">
            <summary className="cursor-pointer text-h3-m text-text"><T s={c.heading} /></summary>
            <div className="mt-4">{c.body}</div>
          </details>
        ))}
      </div>
      <h3 className="mt-12 text-h3-m md:text-h3 text-text"><T s={UI.standards} /></h3>
      <ul className="mt-4 flex flex-wrap gap-3">
        {STANDARDS.map((s) => (
          <li key={s.term.zh} className="rounded border border-line-strong px-3 py-1.5 text-small text-text"><T s={s.term} /></li>
        ))}
      </ul>
    </SectionShell>
  );
}
