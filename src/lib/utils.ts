import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import { text } from "@/theme";

// Teach tailwind-merge the design-system font sizes (`--text-*`), otherwise it
// reads e.g. `text-small` as a text colour and drops it next to `text-text-2`.
const twMerge = extendTailwindMerge({
  extend: { theme: { text: Object.keys(text) } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
