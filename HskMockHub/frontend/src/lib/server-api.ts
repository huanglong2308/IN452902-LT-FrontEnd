import { cookies } from "next/headers";
import { User, UserSchema } from "./schemas";

export const API_URL = process.env.API_URL ?? "http://localhost:8080";

export const ACCESS_TOKEN_COOKIE = "hsk_access_token";
export const REFRESH_TOKEN_COOKIE = "hsk_refresh_token";
export const USER_COOKIE = "hsk_user";

export async function getSessionUser(): Promise<User | null> {
  const store = await cookies();
  const raw = store.get(USER_COOKIE)?.value;
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    const result = UserSchema.safeParse(parsed);
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export async function getAccessToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(ACCESS_TOKEN_COOKIE)?.value ?? null;
}

export async function serverFetchJson<T>(
  path: string,
  options?: { requireAuth?: boolean; cache?: RequestCache }
): Promise<T | null> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (options?.requireAuth) {
    const token = await getAccessToken();
    if (!token) return null;
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${API_URL}${path}`, {
      headers,
      cache: options?.cache ?? "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
