"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { authClient } from "@/lib/auth/client";
import { verifyOtpPayload, type VerifyOtpPayload } from "../types";

export function useVerifyEmail(email: string) {
  const { push } = useRouter();
  const form = useForm<VerifyOtpPayload>({
    resolver: zodResolver(verifyOtpPayload),
    defaultValues: { otp: "" },
  });

  const onSubmit = form.handleSubmit(async ({ otp }) => {
    const { error } = await authClient.emailOtp.verifyEmail({ email, otp });
    if (error) {
      toast.error(error.message ?? "That code didn't work, please try again");
      form.resetField("otp");
      return;
    }
    toast.success("Email verified, welcome!");
    push("/home");
  });

  return { form, onSubmit, isSubmitting: form.formState.isSubmitting };
}
