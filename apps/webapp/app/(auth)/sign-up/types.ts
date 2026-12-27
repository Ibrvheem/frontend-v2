import { z } from "zod";

export const signUpPayload = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().min(1, "Email is required").email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  isTermsAgreed: z.boolean().refine((v) => v, {
    message: "You must agree to the terms and conditions",
  }),
});

export type SignUpPayload = z.infer<typeof signUpPayload>;
