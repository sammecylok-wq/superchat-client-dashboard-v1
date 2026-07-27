import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { translations } from "./translations";
import { defaultLanguage, languageStorageKey, supportedLanguages, type Language } from "./types";
import { LanguageContext } from "./useLanguage";

function initialLanguage(): Language {
  const saved = window.localStorage.getItem(languageStorageKey);
  return supportedLanguages.includes(saved as Language) ? (saved as Language) : defaultLanguage;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(initialLanguage);

  useEffect(() => {
    window.localStorage.setItem(languageStorageKey, language);
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
    document.title = translations[language].common.appName;
  }, [language]);

  const value = useMemo(() => ({ language, setLanguage, copy: translations[language] }), [language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
