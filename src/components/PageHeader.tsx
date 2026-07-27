import type { ReactNode } from "react";

export function PageHeader({ title, intro, action }: { title: string; intro: string; action?: ReactNode }) {
  return (
    <header className="mb-7 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="page-title">{title}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-brand-muted sm:text-base">{intro}</p>
      </div>
      {action}
    </header>
  );
}
