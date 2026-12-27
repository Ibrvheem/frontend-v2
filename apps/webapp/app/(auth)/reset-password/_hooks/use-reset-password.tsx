"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { authClient } from "@/lib/auth/client";
import { resetPasswordPayload, type ResetPasswordPayload } from "../types";

export function useResetPassword(email: string) {
  const { push } = useRouter();
  const form = useForm<ResetPasswordPayload>({
    resolver: zodResolver(resetPasswordPayload),
    defaultValues: { otp: "", password: "" },
  });

  const onSubmit = form.handleSubmit(async ({ otp, password }) => {
    const { error } = await authClient.emailOtp.resetPassword({ email, otp, password });
    if (error) {
      toast.error(error.message ?? "Could not reset your password, please try again");
      form.resetField("otp");
      return;
    }
    toast.success("Password changed, sign in to continue");
    push("/sign-in");
  });

  return { form, onSubmit, isSubmitting: form.formState.isSubmitting };
}
