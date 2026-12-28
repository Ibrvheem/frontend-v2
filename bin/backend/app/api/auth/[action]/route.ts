import { cookies } from "next/headers";
import { z } from "zod";
import { route } from "@/lib/action";
import { api } from "@/lib/api";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  clearTokens,
  isExpired,
  refreshTokens,
  saveTokens,
  type Tokens,
} from "@/lib/auth/tokens";
import { AppError, forbidden, notFound } from "@/lib/result";

// Every login call to your backend is here. If its paths or field names differ, change them
// here (and users/me in lib/auth/server.ts, auth/refresh in lib/auth/tokens.ts).

const email = z.email();
const password = z.string().min(1);
const otp = z.string().length(6);

const noToken = { token: null };

async function signIn(body: unknown) {
  const input = z.object({ email, password }).parse(body);
  try {
    saveTokens(await cookies(), await api.post<Tokens>("auth/signin", input, noToken));
  } catch (e) {
    // not verified yet: send a new code. backends refuse this when one was just sent, that's fine
    if (e instanceof AppError && e.code === "FORBIDDEN") {
      await api.post("auth/resend-otp", { email: input.email }, noToken).catch(() => {});
    }
    throw e;
  }
}

async function signUp(body: unknown) {
  const input = z.object({ name: z.string().min(1), email, password }).parse(body);
  await api.post("auth/signup", input, noToken);
}

async function verifyEmail(body: unknown) {
  const input = z.object({ email, otp }).parse(body);
  const tokens = await api.post<Partial<Tokens> | null>("auth/verify-otp", input, noToken);
  // signs in when the backend returns tokens here, otherwise the user signs in next
  if (tokens?.access_token) saveTokens(await cookies(), tokens as Tokens);
}

async function resendCode(body: unknown) {
  await api.post("auth/resend-otp", z.object({ email }).parse(body), noToken);
}

async function forgotPassword(body: unknown) {
  await api.post("auth/forgot-password", z.object({ email }).parse(body), noToken);
}

async function resetPassword(body: unknown) {
  const input = z.object({ email, otp, password }).parse(body);
  // the code buys a short-lived token that can only change the password
  const { reset_token } = await api.post<{ reset_token: string }>(
    "auth/verify-reset-otp",
    { email: input.email, otp: input.otp },
    noToken,
  );
  await api.post("auth/reset-password", { new_password: input.password }, { token: reset_token });
}

async function signOut() {
  const jar = await cookies();
  let token = jar.get(ACCESS_COOKIE)?.value;
  let refresh_token = jar.get(REFRESH_COOKIE)?.value;
  clearTokens(jar);
  if (!refresh_token) return;
  // signed out here either way, even if the backend can't be reached
  try {
    if (!token || isExpired(token)) {
      const fresh = await refreshTokens(refresh_token);
      if (!fresh) return;
      token = fresh.access_token;
      refresh_token = fresh.refresh_token;
    }
    await api.post("auth/logout", { refresh_token }, { token });
  } catch (e) {
    console.error("Backend log out failed:", e);
  }
}

const actions = new Map<string, (body: unknown) => Promise<void>>([
  ["sign-in", signIn],
  ["sign-up", signUp],
  ["sign-out", signOut],
  ["verify-email", verifyEmail],
  ["resend-code", resendCode],
  ["forgot-password", forgotPassword],
  ["reset-password", resetPassword],
]);

export const POST = route<{ action: string }>(async (req, { params }) => {
  // browsers don't let other sites send JSON here, so this blocks forged requests
  if (!req.headers.get("content-type")?.startsWith("application/json")) throw forbidden();
  const run = actions.get((await params).action);
  if (!run) throw notFound();
  await run(await req.json().catch(() => null));
  return null;
});
