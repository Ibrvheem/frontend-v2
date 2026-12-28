import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center p-6 text-center">
      <p className="text-5xl font-bold text-muted-foreground/40 tabular-nums">404</p>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-3 mb-8 text-muted-foreground">
        The link may be old, or the page may have moved.
      </p>
      <Button asChild>
        <Link href="/">Go home</Link>
      </Button>
    </main>
  );
}
