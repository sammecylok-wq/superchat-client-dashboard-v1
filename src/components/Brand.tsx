import { useState } from "react";
import { MessageCircleMore } from "lucide-react";
import { useLanguage } from "../i18n/useLanguage";

export function Brand({ compact = false }: { compact?: boolean }) {
  const { copy } = useLanguage();
  const [imageFailed, setImageFailed] = useState(false);

  if (!imageFailed) {
    return (
      <img
        src="/images/superchat-logo.png"
        alt={copy.common.brand}
        className={compact ? "h-7 w-auto max-w-[190px] object-contain" : "h-9 w-auto max-w-[220px] object-contain"}
        onError={() => setImageFailed(true)}
      />
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5 font-bold tracking-tight text-brand-navy" aria-label={copy.common.brand}>
      <span className="flex size-9 items-center justify-center rounded-xl bg-brand-blue text-white">
        <MessageCircleMore size={20} aria-hidden="true" />
      </span>
      <span className={compact ? "text-base" : "text-lg"}>SuperChat</span>
    </span>
  );
}
