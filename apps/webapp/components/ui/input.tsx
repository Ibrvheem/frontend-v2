"use client";

import * as React from "react";
import { motion, useMotionTemplate, useMotionValue } from "framer-motion";

import { cn } from "@/lib/utils";

const GLOW_RADIUS = 100;

// filled input whose edge lights up under the cursor
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  const [hovered, setHovered] = React.useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const background = useMotionTemplate`radial-gradient(${hovered ? GLOW_RADIUS : 0}px circle at ${x}px ${y}px, var(--ring), transparent 80%)`;

  return (
    <motion.div
      style={{ background }}
      onMouseMove={({ currentTarget, clientX, clientY }) => {
        const { left, top } = currentTarget.getBoundingClientRect();
        x.set(clientX - left);
        y.set(clientY - top);
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="w-full min-w-0 rounded-lg p-0.5"
    >
      <input
        type={type}
        data-slot="input"
        className={cn(
          // 16px on phones, or iOS zooms in when the field is focused
          "flex h-10 w-full min-w-0 rounded-md bg-field px-3 py-2 text-base transition outline-none file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:ring-2 aria-invalid:ring-destructive/60 md:text-sm dark:shadow-field",
          className,
        )}
        {...props}
      />
    </motion.div>
  );
}

export { Input };
