import type { Language } from "../i18n/types";
import { appConfig } from "../config/appConfig";

type SupportUrlInput = {
  language: Language;
  workspaceName: string;
  email: string;
  currentPath: string;
};

export function createWhatsAppSupportUrl({ language, workspaceName, email, currentPath }: SupportUrlInput) {
  const number = appConfig.supportWhatsApp.replace(/\D/g, "");
  const message = language === "zh"
    ? `你好，我需要 SuperChat 客户后台协助。\n\n公司：\n${workspaceName}\n\n登录 Email：\n${email}\n\n当前页面：\n${currentPath}\n\n问题：\n请在这里说明。`
    : `Hello, I need assistance with the SuperChat customer dashboard.\n\nCompany:\n${workspaceName}\n\nLogin email:\n${email}\n\nCurrent page:\n${currentPath}\n\nIssue:\nPlease describe the issue here.`;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
