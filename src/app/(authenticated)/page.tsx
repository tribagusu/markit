"use client";

import { useEffect, useState } from "react";
import { getAuthFromCookie, COOKIE_NAME } from "@/lib/auth";
import { AuthState } from "@/lib/types";
import AdminDashboard from "./admin-dashboard";
import TeacherHome from "./teacher-home";

export default function HomePage() {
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

  if (!auth) return null;

  if (auth.role === "admin") {
    return <AdminDashboard auth={auth} />;
  }

  return <TeacherHome auth={auth} />;
}
