"use client";

import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { AuthCard } from "../../_components/auth-card";
import { CodeField } from "../../_components/code-field";
import { useVerifyEmail } from "../_hooks/use-verify-email";

export function EmailVerificationForm({ email }: { email: string }) {
  const { form, onSubmit, isSubmitting } = useVerifyEmail(email);

  return (
    <AuthCard
      title="Verify your email"
      description={`Enter the 6-digit code we sent to ${email}.`}
      footer={{ text: "Wrong email?", label: "Go back", href: "/sign-up" }}
    >
      <Form {...form}>
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <CodeField email={email} type="email-verification" />
          <Button type="submit" className="w-full" loading={isSubmitting}>
            Verify email
          </Button>
        </form>
      </Form>
    </AuthCard>
  );
}
