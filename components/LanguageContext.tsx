"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type Lang = "en" | "si";
const D: Record<string, { en: string; si: string }> = {
  home: { en: "Home", si: "මුල් පිටුව" },
  places: { en: "Places", si: "ස්ථාන" },
  map: { en: "Map", si: "සිතියම" },
  plan: { en: "My Plan", si: "මගේ සැලැස්ම" },
  account: { en: "Account", si: "ගිණුම" },
  admin: { en: "Admin", si: "පරිපාලක" },
  placesTitle: { en: "Places to visit", si: "නැරඹිය යුතු ස්ථාන" },
  search: { en: "Search places…", si: "ස්ථාන සොයන්න…" },
  nearest: { en: "Nearest first", si: "ළඟම පළමුව" },
  az: { en: "A – Z", si: "නම අනුව" },
  trail: { en: "My One-Day Trail", si: "මගේ එක් දින සංචාරය" },
  copy: { en: "Copy plan", si: "Plan එක copy කරන්න" },
  share: { en: "Share link", si: "Link එක බෙදාගන්න" },
  pdf: { en: "Download PDF", si: "PDF බාගන්න" },
  clear: { en: "Clear", si: "හිස් කරන්න" },
  add: { en: "+ Add to day plan", si: "+ Plan එකට එක් කරන්න" },
  removeFromPlan: { en: "Remove from plan", si: "Plan එකෙන් ඉවත් කරන්න" },
};

interface Ctx { lang: Lang; setLang: (l: Lang) => void; t: (k: string) => string; }
const C = createContext<Ctx>({ lang: "en", setLang: () => {}, t: (k) => k });

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    const s = localStorage.getItem("lang");
    if (s === "si" || s === "en") setLangState(s);
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = (l: Lang) => { setLangState(l); try { localStorage.setItem("lang", l); } catch {} };
  const t = (k: string) => D[k]?.[lang] ?? k;
  return <C.Provider value={{ lang, setLang, t }}>{children}</C.Provider>;
}
export const useLang = () => useContext(C);