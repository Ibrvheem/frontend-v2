import type { ReactNode } from "react";

interface PageWrapperProps {
  title: string;
  /** the page's main button, shown on the right */
  action?: ReactNode;
  children: ReactNode;
}

export function PageWrapper({ title, action, children }: PageWrapperProps) {
  return (
    <div className="space-y-6">
      <div className="flex min-h-8 items-center justify-between gap-4">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {action}
      </div>
      {children}
    </div>
  );
}
