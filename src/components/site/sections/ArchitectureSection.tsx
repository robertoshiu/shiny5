import { ArchitectureDiagram } from "@/components/architecture/ArchitectureDiagram";
import { SectionShell } from "../SectionShell";

export function ArchitectureSection() {
  return (
    <SectionShell id="architecture">
      <ArchitectureDiagram />
    </SectionShell>
  );
}
