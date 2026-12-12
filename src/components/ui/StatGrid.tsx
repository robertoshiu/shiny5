import { STATS, type StatId } from "@/content/stats";
import { T } from "@/lib/lang";

export function StatTile({ id }: { id: StatId }) {
  const s = STATS[id];
  return (
    <div className="border-t border-line pt-4">
      <div className="text-stat-m md:text-stat text-gold tabular-nums">{s.value}</div>
      <div className="mt-2 text-small text-text"><T s={s.label} /></div>
      {s.sub && <div className="mt-1 text-caption text-text-3"><T s={s.sub} /></div>}
    </div>
  );
}

export function StatGrid({ ids }: { ids: readonly StatId[] }) {
  return (
    <div className="@container">
      <div className="grid grid-cols-2 gap-6 @3xl:grid-cols-4">
        {ids.map((id) => <StatTile key={id} id={id} />)}
      </div>
    </div>
  );
}
