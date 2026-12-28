import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Topbar } from "@/components/topbar";
import { getUser } from "@/lib/auth/server";

// Every dashboard route is authenticated (reads cookies) and must render per-request.
// Without this, `next build` tries to statically prerender them, which fails.
export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  if (!(await getUser())) redirect("/sign-in");

  return (
    <div className="min-h-svh bg-background">
      <Topbar />
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
