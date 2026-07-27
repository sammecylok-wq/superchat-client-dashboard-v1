import { createContext, useContext } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { Translation } from "./translations";
import type { Language } from "./types";

export type LanguageContextValue = {
  language: Language;
  setLanguage: Dispatch<SetStateAction<Language>>;
  copy: Translation;
};

export const LanguageContext = createContext<LanguageContextValue | null>(null);

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider");
  return context;
}
