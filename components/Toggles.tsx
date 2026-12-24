"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/components/LanguageContext";

export default function Toggles() {
  const { lang, setLang } = useLang();
  const [light, setLight] = useState(false);

  useEffect(() => { setLight(document.documentElement.classList.contains("light")); }, []);
  const flip = () => {
    const next = !light;
    document.documentElement.classList.toggle("light", next);
    try { localStorage.setItem("theme", next ? "light" : "dark"); } catch {}
    setLight(next);
  };
  const b = "px-2.5 py-1 rounded-full border border-border text-xs text-muted hover:text-ink hover:border-gold transition-colors";
  return (
    <div className="flex items-center gap-2">
      <button onClick={() => setLang(lang === "en" ? "si" : "en")} className={b}>{lang === "en" ? "සිං" : "EN"}</button>
      <button onClick={flip} className={b} aria-label="Toggle theme">{light ? "🌙" : "☀️"}</button>
    </div>
  );
}