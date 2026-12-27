"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth/client";

export type CodeType = "email-verification" | "forget-password";

const WAIT_MS = 30_000;

export function useResendCode(email: string, type: CodeType) {
  const [justSent, setJustSent] = useState(false);
  const [isPending, startTransition] = useTransition();

  const resend = () =>
    startTransition(async () => {
      const { error } =
        type === "forget-password"
          ? await authClient.emailOtp.requestPasswordReset({ email })
          : await authClient.emailOtp.sendVerificationOtp({ email, type });
      if (error) {
        toast.error(error.message ?? "Could not send a new code, please try again");
        return;
      }
      toast.success("New code sent, check your email");
      setJustSent(true);
      setTimeout(() => setJustSent(false), WAIT_MS);
    });

  return { resend, isPending, justSent };
}
