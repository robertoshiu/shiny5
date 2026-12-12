import { SectionShell } from "../SectionShell";
import { StatGrid } from "@/components/ui/StatGrid";
import { STAT_GROUPS } from "@/content/stats";

export function OutcomesSection() {
  return (
    <SectionShell id="outcomes">
      <StatGrid ids={STAT_GROUPS.outcomes} />
    </SectionShell>
  );
}
