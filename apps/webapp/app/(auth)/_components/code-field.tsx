import { Controller } from "react-hook-form";
import { OtpInput } from "@/components/molecules/otp-input";
import { Button } from "@/components/ui/button";
import { useResendCode, type CodeType } from "../_hooks/use-resend-code";

// the 6-digit code from the email, plus a resend button. bound to the form's `otp` field
export function CodeField({ email, type }: { email: string; type: CodeType }) {
  const { resend, isPending, justSent } = useResendCode(email, type);

  return (
    <Controller
      name="otp"
      render={({ field, fieldState }) => (
        <div className="space-y-2">
          <OtpInput value={field.value} onChange={field.onChange} />
          {fieldState.error && (
            <p className="text-sm text-destructive">{fieldState.error.message}</p>
          )}
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            loading={isPending}
            disabled={justSent}
            onClick={resend}
          >
            {justSent ? "Code sent" : "Resend code"}
          </Button>
        </div>
      )}
    />
  );
}
