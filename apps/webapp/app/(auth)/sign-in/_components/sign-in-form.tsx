"use client";

import ControlledInput from "@/components/molecules/controlled-input";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { AuthCard } from "../../_components/auth-card";
import { useSignIn } from "../_hooks/use-sign-in";

export function SignInForm() {
  const { form, onSubmit, isSubmitting } = useSignIn();

  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to continue."
      footer={{ text: "Don't have an account?", label: "Create account", href: "/sign-up" }}
    >
      <Form {...form}>
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <ControlledInput name="email" label="Email" type="email" placeholder="you@example.com" autoComplete="email" />
          <ControlledInput
            name="password"
            label="Password"
            type="password"
            placeholder="Your password"
            autoComplete="current-password"
            showEyeIcon
            rightLink={{ label: "Forgot password?", href: "/forgot-password" }}
          />
          <Button type="submit" className="w-full" loading={isSubmitting}>
            Sign in
          </Button>
        </form>
      </Form>
    </AuthCard>
  );
}
