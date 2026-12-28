"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { EASE_OUT } from "@/components/motion/stagger-reveal";

interface EmptyStateProps {
  title: string;
  description: string;
  /** the one action that fills it */
  children?: ReactNode;
}

// first-run moments are rare, so they get a little bounce
export function EmptyState({ title, description, children }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", duration: 0.5, bounce: 0.2 }}
      className="space-y-3 rounded-lg border border-dashed p-10 text-center"
    >
      <p className="text-sm font-medium">{title}</p>
      <p className="mx-auto max-w-sm text-sm text-muted-foreground">{description}</p>
      {children && <div className="flex justify-center pt-2">{children}</div>}
    </motion.div>
  );
}

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
}

export function ErrorState({ message, onRetry, retrying }: ErrorStateProps) {
  return (
    <motion.div
      role="alert"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2, ease: EASE_OUT }}
      className="space-y-3 rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-center"
    >
      <p className="text-sm text-destructive">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} loading={retrying}>
          Try again
        </Button>
      )}
    </motion.div>
  );
}
