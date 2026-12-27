"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { authClient } from "@/lib/auth/client";
import { forgotPasswordPayload, type ForgotPasswordPayload } from "../types";

export function useForgotPassword() {
  const { push } = useRouter();
  const form = useForm<ForgotPasswordPayload>({
    resolver: zodResolver(forgotPasswordPayload),
    defaultValues: { email: "" },
  });

  const onSubmit = form.handleSubmit(async ({ email }) => {
    const { error } = await authClient.emailOtp.requestPasswordReset({ email });
    if (error) {
      toast.error(error.message ?? "Could not send the code, please try again");
      return;
    }
    push(`/reset-password?email=${encodeURIComponent(email)}`);
  });

  return { form, onSubmit, isSubmitting: form.formState.isSubmitting };
}
