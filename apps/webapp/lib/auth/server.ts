import "server-only";
import { cache } from "react";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { emailOTP } from "better-auth/plugins/email-otp";
import { headers } from "next/headers";
import { after } from "next/server";
import { db, schema } from "@repo/database";
import { APP_NAME } from "@/lib/config";
import { sendEmail } from "@/lib/email";

const CODE_MINUTES = 10;

// Sends after the response, so its timing doesn't reveal whether an account exists.
// Next can lose track of the request inside a database callback. after() throws then, so
// return the promise instead and Better Auth waits for it.
function emailLater(email: Parameters<typeof sendEmail>[0]): Promise<void> {
  const sent = sendEmail(email).catch((e) => console.error("Could not send email:", e));
  try {
    after(sent);
    return Promise.resolve();
  } catch {
    return sent;
  }
}

export const auth = betterAuth({
  appName: APP_NAME,
  database: drizzleAdapter(db, {
    provider: "pg",
    // our tables are plural (users, sessions...), Better Auth expects singular names
    schema: {
      user: schema.users,
      session: schema.sessions,
      account: schema.accounts,
      verification: schema.verifications,
    },
  }),
  // Next picks another port when 3000 is busy
  trustedOrigins: process.env.NODE_ENV === "development" ? ["http://localhost:*"] : [],
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    revokeSessionsOnPasswordReset: true,
    // the sign-up page can't say the email is taken, so tell its owner instead
    onExistingUserSignUp: async ({ user }) =>
      emailLater({
        to: user.email,
        subject: `You already have an ${APP_NAME} account`,
        text: "Someone tried to sign up with this email. If it was you, sign in or reset your password instead.",
      }),
  },
  emailVerification: { sendOnSignUp: true, sendOnSignIn: true, autoSignInAfterVerification: true },
  plugins: [
    emailOTP({
      overrideDefaultEmailVerification: true,
      storeOTP: "hashed",
      expiresIn: CODE_MINUTES * 60,
      sendVerificationOTP: async ({ email, otp, type }) =>
        emailLater({
          to: email,
          subject: type === "forget-password" ? "Reset your password" : "Your verification code",
          text: `Your ${APP_NAME} code is ${otp}. It works for ${CODE_MINUTES} minutes.`,
        }),
    }),
    // lets server actions set the session cookie. keep this last
    nextCookies(),
  ],
});

export type SessionUser = typeof auth.$Infer.Session.user;

// the signed-in user, or null. cached, so one request only looks it up once
export const getUser = cache(async (): Promise<SessionUser | null> => {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
});
