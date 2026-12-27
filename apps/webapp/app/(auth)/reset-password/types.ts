import { z } from "zod";

export const resetPasswordPayload = z.object({
  otp: z.string().length(6, "Enter all 6 digits"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type ResetPasswordPayload = z.infer<typeof resetPasswordPayload>;
