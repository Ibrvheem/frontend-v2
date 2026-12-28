import type { ReactNode } from "react";
import Link from "next/link";
import { LegalFooter } from "@/components/molecules/legal-footer";
import { APP_NAME } from "@/lib/config";

// Standalone shell for the public policy pages (no dashboard chrome). Reachable
// while logged out (auth footer) or logged in (profile menu).
export default function LegalLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-svh flex flex-col">
      <header className="border-b border-border">
        <div className="w-full max-w-2xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link
            href="/"
            className="text-lg font-semibold tracking-tight"
          >
            {APP_NAME}
          </Link>
          <Link
            href="/"
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Back to app
          </Link>
        </div>
      </header>

      <main className="flex-1 w-full max-w-2xl mx-auto px-6 py-14">
        {children}
      </main>

      <footer className="border-t border-border py-6">
        <LegalFooter />
      </footer>
    </div>
  );
}
