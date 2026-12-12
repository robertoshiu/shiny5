import { asset } from "@/lib/asset";

export function Logo({ size = 28, className }: { size?: number; className?: string }) {
  return <img src={asset("/assets/images/logo-metal.webp")} height={size} alt="顯藝科技 ShinyLogic" className={className} style={{ width: "auto", height: size }} decoding="async" />;
}
