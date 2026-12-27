"use client";

import ControlledInput from "@/components/molecules/controlled-input";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { AuthCard } from "../../_components/auth-card";
import { CodeField } from "../../_components/code-field";
import { useResetPassword } from "../_hooks/use-reset-password";

export function ResetPasswordForm({ email }: { email: string }) {
  const { form, onSubmit, isSubmitting } = useResetPassword(email);

  return (
    <AuthCard
      title="Reset password"
      description={`If ${email} has an account, we sent it a 6-digit code.`}
      footer={{ text: "Remembered it?", label: "Sign in", href: "/sign-in" }}
    >
      <Form {...form}>
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <CodeField email={email} type="forget-password" />
          <ControlledInput
            name="password"
            label="New password"
            type="password"
            autoComplete="new-password"
            description="At least 8 characters"
            showEyeIcon
          />
          <Button type="submit" className="w-full" loading={isSubmitting}>
            Change password
          </Button>
        </form>
      </Form>
    </AuthCard>
  );
}
