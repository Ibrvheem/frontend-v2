import type { ReactNode } from "react";
import Link from "next/link";

interface AuthCardProps {
  title: string;
  description: ReactNode;
  children: ReactNode;
  footer: { text: string; label: string; href: string };
}

// the frame every auth form sits in
export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <div className="flex flex-1 items-center justify-center p-4 md:p-6">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">{title}</h1>
          <p className="text-sm break-words text-muted-foreground">{description}</p>
        </div>
        {children}
        <p className="text-sm text-muted-foreground">
          {footer.text}{" "}
          <Link href={footer.href} className="text-primary-text hover:underline">
            {footer.label}
          </Link>
        </p>
      </div>
    </div>
  );
}
