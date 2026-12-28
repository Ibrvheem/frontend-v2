"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center p-6 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="mt-3 mb-8 text-muted-foreground">It&apos;s on our side. Please try again.</p>
      <Button onClick={reset}>Try again</Button>
      {error.digest && (
        <p className="mt-8 font-mono text-xs text-muted-foreground">Error ID: {error.digest}</p>
      )}
    </main>
  );
}
