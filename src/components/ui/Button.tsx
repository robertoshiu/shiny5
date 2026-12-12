import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary";
const VARIANT: Record<ButtonVariant, string> = {
  primary: "bg-gold text-gold-ink",
  secondary: "border border-line-strong text-text hover:border-gold hover:text-gold",
};
export const buttonClass = (variant: ButtonVariant, className?: string) =>
  cn("inline-flex items-center justify-center rounded px-[18px] py-[10px] text-button transition-colors duration-200 ease-out", VARIANT[variant], className);

export function Button({ href, variant, className, children }: { href: string; variant: ButtonVariant; className?: string; children: ReactNode }) {
  if (href.startsWith("mailto:")) return <a href={href} className={buttonClass(variant, className)}>{children}</a>;
  return <Link href={href} className={buttonClass(variant, className)}>{children}</Link>;
}
