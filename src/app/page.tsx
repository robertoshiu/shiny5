import type { Metadata } from "next";
import { SitePage } from "@/components/site/SitePage";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  path: "/",
  title: "顯藝科技 ShinyLogic — 智能晶圓廠 IT/OT 全棧建置",
  description: "顯藝科技 ShinyLogic — 為晶圓廠交付並承擔 IT/OT+AI 全棧的建置、整合與維運責任。完整六層技術堆疊，從設備數據到 AI 決策閉環，100% 歸檔回您。",
});

export default function Home() {
  return <SitePage />;
}
