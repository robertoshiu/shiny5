import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Tag";
import { PROCESS_ART } from "@/components/illustrations/process";
import { PROCESSES } from "@/content/process";
import { T } from "@/lib/lang";

export function ProcessGrid() {
  return (
    <div className="@container">
      <ul className="grid gap-6 @xl:grid-cols-2 @5xl:grid-cols-4">
        {PROCESSES.map((p) => {
          const Art = PROCESS_ART[p.id];
          return (
            <li key={p.id}>
              <Card className="flex h-full flex-col gap-4">
                <Art className="h-16 w-16 text-gold" />
                <h3 className="text-h3-m md:text-h3 text-text"><T s={p.title} /></h3>
                <div><Tag><T s={p.tag} /></Tag></div>
                <p className="text-small text-text-2"><T s={p.body} /></p>
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
