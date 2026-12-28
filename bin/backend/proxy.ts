import { NextResponse, type NextRequest } from "next/server";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  clearTokens,
  isExpired,
  refreshTokens,
  saveTokens,
  type Tokens,
} from "@/lib/auth/tokens";

// everything else needs a session
const publicRoutes = [
  "/sign-in",
  "/sign-up",
  "/email-verification",
  "/forgot-password",
  "/reset-password",
  "/terms-of-service",
  "/privacy-policy",
  "/cookie-policy",
];

// Swaps an expired access token for a new one and redirects signed-out visitors. The real
// check is getUser(), which the dashboard layout and action() both run.
export async function proxy(request: NextRequest) {
  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  let signedIn = !!access && !isExpired(access);
  let fresh: Tokens | null | undefined; // null: the backend refused the refresh token

  if (!signedIn && refresh) {
    try {
      fresh = await refreshTokens(refresh);
      signedIn = !!fresh;
    } catch (e) {
      console.error("Could not refresh the session:", e); // keep the cookies, try again next time
    }
  }

  // what this request's pages and actions will see
  if (fresh) request.cookies.set(ACCESS_COOKIE, fresh.access_token);
  else if (!signedIn) request.cookies.delete(ACCESS_COOKIE);

  const response = respond(request, signedIn);
  if (fresh) saveTokens(response.cookies, fresh);
  if (fresh === null) clearTokens(response.cookies);
  return response;
}

function respond(request: NextRequest, signedIn: boolean) {
  const { pathname, search } = request.nextUrl;
  const isPublic = publicRoutes.some((r) => pathname === r || pathname.startsWith(`${r}/`));
  // api routes answer for themselves
  if (signedIn || isPublic || pathname.startsWith("/api/")) {
    return NextResponse.next({ request: { headers: request.headers } });
  }

  const url = new URL("/sign-in", request.url);
  if (pathname !== "/") url.searchParams.set("callbackUrl", pathname + search);
  return NextResponse.redirect(url);
}

export const config = {
  // skip the login routes, Next internals and files
  matcher: ["/((?!api/auth|_next/static|_next/image|.*\\..*).*)"],
};
