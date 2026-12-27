import { createAuthClient } from "better-auth/react";
import { emailOTPClient } from "better-auth/client/plugins";

// a dropped connection comes back as a normal { error }, so forms don't need try/catch
const safeFetch: typeof fetch = (input, init) =>
  fetch(input, init).catch(() =>
    Response.json({ message: "Can't reach the server, please try again" }, { status: 503 }),
  );

// sign in, sign up and sign out from client components. on the server use getUser()
export const authClient = createAuthClient({
  plugins: [emailOTPClient()],
  fetchOptions: { customFetchImpl: safeFetch },
});
