import * as React from "react";

import { cn } from "@/lib/utils";

// multi-line sibling of Input: same surface, no hover glow
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <div className="w-full rounded-lg p-0.5">
      <textarea
        data-slot="textarea"
        className={cn(
          "flex min-h-24 w-full resize-y rounded-md bg-field px-3 py-2 text-base transition outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:ring-2 aria-invalid:ring-destructive/60 md:text-sm dark:shadow-field",
          className,
        )}
        {...props}
      />
    </div>
  );
}

export { Textarea };
