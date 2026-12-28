// the backend's tokens live in httpOnly cookies, so browser code never sees them

export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";

export type Tokens = { access_token: string; refresh_token?: string };

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 60 * 60 * 24 * 7, // 7 days
} as const;

// both cookies() and response.cookies fit this
type CookieJar = {
  set: (name: string, value: string, options: typeof COOKIE_OPTIONS) => unknown;
  delete: (name: string) => unknown;
};

export function saveTokens(jar: CookieJar, tokens: Tokens) {
  jar.set(ACCESS_COOKIE, tokens.access_token, COOKIE_OPTIONS);
  if (tokens.refresh_token) jar.set(REFRESH_COOKIE, tokens.refresh_token, COOKIE_OPTIONS);
  else jar.delete(REFRESH_COOKIE);
}

export function clearTokens(jar: CookieJar) {
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
}

export function backendUrl(path: string) {
  const base = process.env.BASE_URL;
  if (!base) throw new Error("BASE_URL is not set. Add your backend's address to .env");
  return `${base.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

// Only reads the date, it does not verify the token. The backend does that.
export function isExpired(token: string) {
  try {
    const { exp } = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString());
    return typeof exp === "number" && Date.now() / 1000 > exp - 30;
  } catch {
    return false; // not a JWT, let the backend decide
  }
}

// Requests that arrive together share one refresh. Many backends accept a refresh
// token only once, so a second call would sign the user out.
const recent = new Map<string, Promise<Tokens | null>>();

// new tokens, or null when the backend refuses. throws when it can't be reached
export function refreshTokens(refreshToken: string) {
  let result = recent.get(refreshToken);
  if (!result) {
    result = requestTokens(refreshToken);
    recent.set(refreshToken, result);
    const forget = () => recent.delete(refreshToken);
    result.then(() => setTimeout(forget, 10_000), forget);
  }
  return result;
}

async function requestTokens(refreshToken: string): Promise<Tokens | null> {
  const res = await fetch(backendUrl("auth/refresh"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshToken }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (res.status === 429 || res.status >= 500) throw new Error(`auth/refresh returned ${res.status}`);
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.data?.access_token) return null;
  return { refresh_token: refreshToken, ...body.data };
}
