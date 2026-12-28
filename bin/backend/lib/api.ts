import "server-only";
import { cookies } from "next/headers";
import { ACCESS_COOKIE, backendUrl } from "@/lib/auth/tokens";
import { AppError, type ErrorCode, type Paginated } from "@/lib/result";

// Calls your backend as the signed-in user. It expects { success, message, data } back,
// returns data, and throws an AppError with the backend's message when a call is refused.
// action() turns that into a Result.

const CODES: Record<number, ErrorCode> = {
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
};

// token: leave it out to use the signed-in user's, null to send none
type Options = { token?: string | null };

async function request(method: string, path: string, body?: unknown, { token }: Options = {}) {
  const bearer = token === undefined ? (await cookies()).get(ACCESS_COOKIE)?.value : token;
  const headers = new Headers();
  if (bearer) headers.set("Authorization", `Bearer ${bearer}`);
  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) headers.set("Content-Type", "application/json");

  const res = await fetch(backendUrl(path), {
    method,
    headers,
    body: isForm ? body : JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(30_000),
  });
  const json = await res.json().catch(() => null);
  if (res.ok && json?.success !== false) return json;

  const status: number = res.ok ? (json.status_code ?? 400) : res.status;
  // validation errors can come as a list, show the first
  const message = [json?.message].flat()[0];
  if (status >= 500 || typeof message !== "string") {
    throw new Error(`${method} ${path} returned ${status}: ${message ?? "no message"}`);
  }
  throw new AppError(CODES[status] ?? "VALIDATION", message);
}

export const api = {
  get: async <T>(path: string, options?: Options): Promise<T> =>
    (await request("GET", path, undefined, options))?.data,
  post: async <T>(path: string, body?: unknown, options?: Options): Promise<T> =>
    (await request("POST", path, body, options))?.data,
  put: async <T>(path: string, body?: unknown): Promise<T> =>
    (await request("PUT", path, body))?.data,
  patch: async <T>(path: string, body?: unknown): Promise<T> =>
    (await request("PATCH", path, body))?.data,
  delete: async <T>(path: string, body?: unknown): Promise<T> =>
    (await request("DELETE", path, body))?.data,

  // for lists with pages: pass the result's meta to AppPagination
  list: async <T>(path: string): Promise<Paginated<T>> => {
    const { data, meta } = await request("GET", path);
    const { page, limit, total, total_pages } = meta;
    return { items: data, meta: { page, limit, total, totalPages: total_pages } };
  },
};
