import { useLanguage } from "../i18n/useLanguage";

export function LanguageSwitcher({ mobile = false, onChange }: { mobile?: boolean; onChange?: () => void }) {
  const { language, setLanguage, copy } = useLanguage();
  const change = (next: "zh" | "en") => {
    setLanguage(next);
    onChange?.();
  };
  return (
    <div className="language-switch" role="group" aria-label={copy.common.language}>
      <button type="button" aria-pressed={language === "zh"} onClick={() => change("zh")}>中文</button>
      <span aria-hidden="true">/</span>
      <button type="button" aria-pressed={language === "en"} onClick={() => change("en")}>{mobile ? "English" : "EN"}</button>
    </div>
  );
}
