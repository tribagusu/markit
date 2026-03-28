"use client";

import { useState, useEffect } from "react";
import { AuthState } from "./types";
import { getAuthFromCookie, COOKIE_NAME } from "./auth";

export function useAuth(): AuthState | null {
  const [auth, setAuth] = useState<AuthState | null>(null);
  useEffect(() => {
    const cookie = document.cookie
      .split("; ")
      .find((c) => c.startsWith(COOKIE_NAME + "="))
      ?.split("=")
      .slice(1)
      .join("=");
    setAuth(getAuthFromCookie(cookie));
  }, []);
  return auth;
}
