import type { Metadata } from "next";
import localFont from "next/font/local";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { HtmlLangSync } from "@/lib/lang";
import { SITE_URL } from "@/lib/metadata";
import "./globals.css";

// Self-hosted CJK subset (spec §4.2.1). Both weights preloaded (user decision 2026-12-12).
const notoSansTC = localFont({
  variable: "--font-noto-tc",
  display: "swap",
  preload: true,
  adjustFontFallback: false,
  src: [
    { path: "../fonts/generated/NotoSansTC-400.woff2", weight: "400", style: "normal" },
    { path: "../fonts/generated/NotoSansTC-700.woff2", weight: "700", style: "normal" },
  ],
});
// next/font/google downloads at build time and self-hosts; no runtime CDN.
const plexSans = IBM_Plex_Sans({ weight: ["400", "500", "600"], subsets: ["latin"], variable: "--font-plex-sans", display: "swap" });
const plexMono = IBM_Plex_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-plex-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-Hant" className={`${notoSansTC.variable} ${plexSans.variable} ${plexMono.variable}`}>
      <body>
        <HtmlLangSync />
        {children}
      </body>
    </html>
  );
}
