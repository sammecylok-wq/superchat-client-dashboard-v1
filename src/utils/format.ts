import type { Language } from "../i18n/types";

export function maskPhoneNumber(value: string | null | undefined) {
  if (!value) return "—";
  if (value.includes("*")) return value;
  const digits = value.replace(/\D/g, "");
  if (digits.length < 7) return "***";
  const country = digits.startsWith("60") ? "+60 " : "+";
  const local = digits.startsWith("60") ? digits.slice(2) : digits;
  return `${country}${local.slice(0, 2)}-*** ${local.slice(-4)}`;
}

export function displayContact(contact: { display_name: string | null; phone_masked: string | null } | null) {
  return contact?.display_name?.trim() || maskPhoneNumber(contact?.phone_masked);
}

export function formatDateTime(value: string | null | undefined, language: Language) {
  if (!value) return null;
  return new Intl.DateTimeFormat(language === "zh" ? "zh-MY" : "en-MY", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kuala_Lumpur",
  }).format(new Date(value));
}

export function formatDate(value: string | null | undefined, language: Language) {
  if (!value) return "—";
  return new Intl.DateTimeFormat(language === "zh" ? "zh-MY" : "en-MY", {
    dateStyle: "medium",
    timeZone: "Asia/Kuala_Lumpur",
  }).format(new Date(`${value}T00:00:00+08:00`));
}

export function formatTime(value: string | null | undefined) {
  if (!value) return "—";
  return value.slice(0, 5);
}

export function initials(name: string | null | undefined, email: string | null | undefined) {
  const source = name?.trim() || email?.split("@")[0] || "SC";
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}
