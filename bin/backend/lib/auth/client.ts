import type { Result } from "@/lib/result";

type AuthError = { code: string; message: string };

// posts to app/api/auth/[action], which talks to the backend
async function send(action: string, body: object = {}): Promise<{ error: AuthError | null }> {
  try {
    const res = await fetch(`/api/auth/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result: Result<unknown> = await res.json();
    return { error: result.ok ? null : result.error };
  } catch {
    return { error: { code: "OFFLINE", message: "Can't reach the server, please try again" } };
  }
}

type Email = { email: string };

// sign in, sign up and sign out from client components. on the server use getUser()
export const authClient = {
  signIn: {
    email: async (input: Email & { password: string }) => {
      const { error } = await send("sign-in", input);
      // the backend answers 403 when the email is not verified yet
      if (error?.code === "FORBIDDEN") return { error: { ...error, code: "EMAIL_NOT_VERIFIED" } };
      return { error };
    },
  },
  signUp: {
    email: (input: Email & { name: string; password: string }) => send("sign-up", input),
  },
  signOut: () => send("sign-out"),
  emailOtp: {
    verifyEmail: (input: Email & { otp: string }) => send("verify-email", input),
    sendVerificationOtp: ({ email }: Email & { type: "email-verification" }) =>
      send("resend-code", { email }),
    requestPasswordReset: (input: Email) => send("forgot-password", input),
    resetPassword: (input: Email & { otp: string; password: string }) =>
      send("reset-password", input),
  },
};
