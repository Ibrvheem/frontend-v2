import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { LegalFooter } from "@/components/molecules/legal-footer";
import { getUser } from "@/lib/auth/server";

export default async function AuthLayout({ children }: { children: ReactNode }) {
  if (await getUser()) redirect("/home");

  return (
    <div className="flex min-h-svh flex-col">
      <div className="flex flex-1 flex-col">{children}</div>
      <footer className="border-t border-border bg-background px-4 py-3">
        <LegalFooter />
      </footer>
    </div>
  );
}
