import type { ReactNode } from "react";
import Link from "next/link";
import { FadeIn } from "@/components/motion/fade-in";

interface AuthCardProps {
  title: string;
  description: ReactNode;
  children: ReactNode;
  footer: { text: string; label: string; href: string };
}

// the frame every auth form sits in
export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <FadeIn>
      <div className="mb-8 space-y-1.5">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm break-words text-muted-foreground">{description}</p>
      </div>
      {children}
      <p className="mt-6 text-sm text-muted-foreground">
        {footer.text}{" "}
        <Link href={footer.href} className="text-foreground underline underline-offset-4">
          {footer.label}
        </Link>
      </p>
    </FadeIn>
  );
}
