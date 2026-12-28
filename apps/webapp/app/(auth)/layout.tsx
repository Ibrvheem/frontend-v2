import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LegalFooter } from "@/components/molecules/legal-footer";
import { getUser } from "@/lib/auth/server";
import { APP_NAME } from "@/lib/config";

// login pages have no search value
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AuthLayout({ children }: { children: ReactNode }) {
  if (await getUser()) redirect("/home");

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="p-6">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          {APP_NAME}
        </Link>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-4 pb-24">
        <div className="w-full max-w-sm">{children}</div>
      </main>
      <footer className="px-4 pb-6">
        <LegalFooter />
      </footer>
    </div>
  );
}
