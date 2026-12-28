"use client";

import Link from "next/link";
import ControlledInput from "@/components/molecules/controlled-input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { AuthCard } from "../../_components/auth-card";
import { useSignUp } from "../_hooks/use-sign-up";

export function SignUpForm() {
  const { form, onSubmit, isSubmitting } = useSignUp();

  return (
    <AuthCard
      title="Create account"
      description="Create your account to get started."
      footer={{ text: "Already have an account?", label: "Sign in", href: "/sign-in" }}
    >
      <Form {...form}>
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <ControlledInput name="name" label="Name" placeholder="Your name" autoComplete="name" />
          <ControlledInput name="email" label="Email" type="email" placeholder="you@example.com" autoComplete="email" />
          <ControlledInput
            name="password"
            label="Password"
            type="password"
            placeholder="Choose a password"
            autoComplete="new-password"
            description="At least 8 characters"
            showEyeIcon
          />
          <FormField
            name="isTermsAgreed"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center gap-2">
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                  <FormLabel className="block text-xs font-normal text-muted-foreground">
                    I agree to the{" "}
                    <Link href="/terms-of-service" target="_blank" className="text-foreground underline underline-offset-4">
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link href="/privacy-policy" target="_blank" className="text-foreground underline underline-offset-4">
                      Privacy Policy
                    </Link>
                  </FormLabel>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full" loading={isSubmitting}>
            Create account
          </Button>
        </form>
      </Form>
    </AuthCard>
  );
}
