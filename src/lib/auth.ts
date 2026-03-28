import { AuthState } from "./types";

const COOKIE_NAME = "markit-auth";

export function getAuthFromCookie(cookieValue: string | undefined): AuthState | null {
  if (!cookieValue) return null;
  try {
    return JSON.parse(decodeURIComponent(cookieValue));
  } catch {
    return null;
  }
}

export function serializeAuth(auth: AuthState): string {
  return encodeURIComponent(JSON.stringify(auth));
}

export { COOKIE_NAME };
