"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { authClient } from "@/lib/auth/client";
import { signUpPayload, type SignUpPayload } from "../types";

export function useSignUp() {
  const { push } = useRouter();
  const form = useForm<SignUpPayload>({
    resolver: zodResolver(signUpPayload),
    defaultValues: { name: "", email: "", password: "", isTermsAgreed: false },
  });

  const onSubmit = form.handleSubmit(async ({ name, email, password }) => {
    const { error } = await authClient.signUp.email({ name, email, password });
    if (error) {
      toast.error(error.message ?? "Could not create your account, please try again");
      return;
    }
    toast.success("Check your email for a code");
    push(`/email-verification?email=${encodeURIComponent(email)}`);
  });

  return { form, onSubmit, isSubmitting: form.formState.isSubmitting };
}
