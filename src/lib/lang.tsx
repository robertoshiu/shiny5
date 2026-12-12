"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import type { I18n } from "@/content/detailTypes";

export type Lang = "zh" | "en";

const STORAGE_KEY = "shiny5.lang";
const CHANGE_EVENT = "shiny5:lang";
const HTML_LANG: Record<Lang, string> = { zh: "zh-Hant", en: "en" };

/** In-memory choice so switching still works when localStorage is unavailable. */
let memoryLang: Lang | null = null;

function subscribe(onChange: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== null && e.key !== STORAGE_KEY) return;
    memoryLang = null; // another tab changed it: re-read from storage
    onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function readLang(): Lang {
  if (memoryLang) return memoryLang;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "zh";
  } catch {
    return "zh";
  }
}

/** Static HTML is always Chinese (spec §5.5); the stored choice applies after hydration. */
const serverLang = (): Lang => "zh";

/** Persist the choice across routes and update <html lang> immediately (spec §10.13). */
export function setLang(lang: Lang): void {
  memoryLang = lang;
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Storage unavailable (e.g. blocked): the choice cannot persist; nothing else to do.
  }
  document.documentElement.lang = HTML_LANG[lang];
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useLang(): Lang {
  return useSyncExternalStore(subscribe, readLang, serverLang);
}

export function pick(s: I18n, lang: Lang): string {
  return lang === "en" ? s.en || s.zh : s.zh;
}

export function useT(): (s: I18n) => string {
  const lang = useLang();
  return useCallback((s: I18n) => pick(s, lang), [lang]);
}

/** Render an I18n string from a server component. */
export function T({ s }: { s: I18n }) {
  const t = useT();
  return <>{t(s)}</>;
}

/** Mounted once in the root layout: applies the stored language to <html lang> on load. */
export function HtmlLangSync(): null {
  const lang = useLang();
  useEffect(() => {
    document.documentElement.lang = HTML_LANG[lang];
  }, [lang]);
  return null;
}
