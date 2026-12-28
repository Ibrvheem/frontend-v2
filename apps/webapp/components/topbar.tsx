import { Suspense } from "react";
import Link from "next/link";
import { NavLinks } from "@/components/nav-links";
import UserProfile from "@/components/molecules/user-profile";
import { Skeleton } from "@/components/ui/skeleton";
import { APP_NAME } from "@/lib/config";

export function Topbar() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-4">
        <Link href="/home" className="shrink-0 text-lg font-semibold tracking-tight">
          {APP_NAME}
        </Link>
        <NavLinks />
        <div className="ml-auto shrink-0">
          <Suspense fallback={<Skeleton className="size-7 rounded-full" />}>
            <UserProfile />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
