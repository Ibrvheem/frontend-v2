import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { api } from "@/lib/api";
import { ACCESS_COOKIE } from "@/lib/auth/tokens";
import { AppError } from "@/lib/result";

// what GET /users/me returns. add your own fields here
export type SessionUser = { id: string; name: string; email: string };

// The signed-in user, or null. It asks the backend, so a fake or revoked token never counts.
// cached, so one request only looks it up once
export const getUser = cache(async (): Promise<SessionUser | null> => {
  if (!(await cookies()).has(ACCESS_COOKIE)) return null;
  try {
    return await api.get<SessionUser>("users/me");
  } catch (e) {
    if (e instanceof AppError && (e.code === "UNAUTHORIZED" || e.code === "FORBIDDEN")) return null;
    throw e;
  }
});
