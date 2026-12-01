"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { translations, defaultLang, supportedLangs } from "@/lib/i18n";

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(defaultLang);

  // Persist language selection across page loads
  useEffect(() => {
    const stored = localStorage.getItem("arthasathi_lang");
    if (stored && supportedLangs.includes(stored)) {
      setLangState(stored);
    }
  }, []);

  const setLang = (code) => {
    if (!supportedLangs.includes(code)) return;
    setLangState(code);
    localStorage.setItem("arthasathi_lang", code);
  };

  const t = translations[lang] || translations[defaultLang];

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, supportedLangs }}>
      {children}
    </LanguageContext.Provider>
  );
}

// Hook — use anywhere: const { t, lang, setLang } = useLang();
export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be used inside <LanguageProvider>");
  return ctx;
}
