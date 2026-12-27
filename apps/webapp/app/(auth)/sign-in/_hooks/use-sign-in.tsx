"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { authClient } from "@/lib/auth/client";
import { signInPayload, type SignInPayload } from "../types";

// where to go after signing in. only paths on this site are allowed
function getCallbackPath() {
  const { origin, search } = window.location;
  const callback = new URLSearchParams(search).get("callbackUrl");
  if (!callback || !URL.canParse(callback, origin)) return "/home";
  const url = new URL(callback, origin);
  return url.origin === origin ? url.pathname + url.search : "/home";
}

export function useSignIn() {
  const { push } = useRouter();
  const form = useForm<SignInPayload>({
    resolver: zodResolver(signInPayload),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = form.handleSubmit(async (data) => {
    const { error } = await authClient.signIn.email(data);
    if (error?.code === "EMAIL_NOT_VERIFIED") {
      toast.info("Verify your email first. We sent you a new code");
      push(`/email-verification?email=${encodeURIComponent(data.email)}`);
      return;
    }
    if (error) {
      toast.error(error.message ?? "Could not sign in, please try again");
      return;
    }
    push(getCallbackPath());
  });

  return { form, onSubmit, isSubmitting: form.formState.isSubmitting };
}
