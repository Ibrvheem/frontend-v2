import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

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

// A quick redirect for signed-out visitors. It only checks that a cookie exists, the real
// check is getUser(), which the dashboard layout and action() both run.
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isPublic = publicRoutes.some((r) => pathname === r || pathname.startsWith(`${r}/`));
  if (isPublic || getSessionCookie(request)) return NextResponse.next();

  const url = new URL("/sign-in", request.url);
  if (pathname !== "/") url.searchParams.set("callbackUrl", pathname + search);
  return NextResponse.redirect(url);
}

export const config = {
  // skip api routes, Next internals and files
  matcher: ["/((?!api|_next/static|_next/image|.*\\..*).*)"],
};
