import { GOVERNANCE, REPLICATION, RISKS, slideDetail } from "@/content/details/delivery";
import { T } from "@/lib/lang";
import { Card } from "@/components/ui/Card";
import { Kicker } from "@/components/ui/Kicker";
import { Tag } from "@/components/ui/Tag";
import { PhaseTimeline } from "../delivery/PhaseTimeline";
import { ReplicationVideo } from "../delivery/ReplicationVideo";
import { SectionShell } from "../SectionShell";

const [, governance, risks] = slideDetail.sections;
const H3 = "text-h3-m md:text-h3 text-text";
const BLOCK = "mt-12 md:mt-16";

export function DeliverySection() {
  return (
    <SectionShell id="delivery">
      <PhaseTimeline />

      <h3 className={`${BLOCK} ${H3}`}><T s={governance.heading} /></h3>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {GOVERNANCE.map((g) => (
          <Card key={g.term.zh}>
            <h4 className="text-small font-bold text-text"><T s={g.term} /></h4>
            {g.tag && <div className="mt-3"><Tag><T s={g.tag} /></Tag></div>}
            <p className="mt-3 text-small text-text-2"><T s={g.desc} /></p>
          </Card>
        ))}
      </div>

      <h3 className={`${BLOCK} ${H3}`}><T s={risks.heading} /></h3>
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {RISKS.map((r) => (
          <Card key={r.title.zh}>
            {r.tag && <Kicker><T s={r.tag} /></Kicker>}
            <h4 className="mt-2 text-small font-bold text-text"><T s={r.title} /></h4>
            <p className="mt-2 text-small text-text-2"><T s={r.body} /></p>
          </Card>
        ))}
      </div>

      <h3 className={`${BLOCK} ${H3}`}><T s={REPLICATION.heading} /></h3>
      <div className="mt-6 grid items-center gap-6 md:grid-cols-2 md:gap-8">
        <ReplicationVideo />
        <ul className="space-y-3 text-body-m md:text-body text-text-2">
          {REPLICATION.items.map((i) => (
            <li key={i.zh} className="border-l border-gold-line pl-4"><T s={i} /></li>
          ))}
        </ul>
      </div>
    </SectionShell>
  );
}
