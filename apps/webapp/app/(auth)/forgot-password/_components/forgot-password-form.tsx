"use client";

import ControlledInput from "@/components/molecules/controlled-input";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { AuthCard } from "../../_components/auth-card";
import { useForgotPassword } from "../_hooks/use-forgot-password";

export function ForgotPasswordForm() {
  const { form, onSubmit, isSubmitting } = useForgotPassword();

  return (
    <AuthCard
      title="Forgot password?"
      description="Enter your email and we'll send you a reset code."
      footer={{ text: "Remembered it?", label: "Sign in", href: "/sign-in" }}
    >
      <Form {...form}>
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <ControlledInput name="email" label="Email" type="email" placeholder="you@example.com" autoComplete="email" />
          <Button type="submit" className="w-full" loading={isSubmitting}>
            Send reset code
          </Button>
        </form>
      </Form>
    </AuthCard>
  );
}
