import { NextRequest, NextResponse } from "next/server";
import { getTenantBySlug } from "./lib/mock-data";

export function middleware(request: NextRequest) {
  const host = request.headers.get("host") || "";
  const pathname = request.nextUrl.pathname;

  // Extract subdomain: "greenhill.markit.app" → "greenhill"
  // For localhost, fall back to "demo" tenant
  let slug = "demo";
  const parts = host.split(".");
  if (parts.length >= 3) {
    // e.g. greenhill.markit.app
    slug = parts[0];
  } else if (parts.length === 2 && !parts[0].includes("localhost")) {
    // e.g. greenhill.localhost — dev with subdomain
    slug = parts[0];
  }

  // Skip tenant resolution for static assets and Next.js internals
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Resolve tenant
  const tenant = getTenantBySlug(slug);

  if (!tenant) {
    // Unknown subdomain → rewrite to not-found page
    const url = request.nextUrl.clone();
    url.pathname = "/not-found-tenant";
    return NextResponse.rewrite(url);
  }

  // Inject tenant info into request headers for downstream consumption
  const headers = new Headers(request.headers);
  headers.set("x-tenant-id", tenant.id);
  headers.set("x-tenant-slug", tenant.slug);
  headers.set("x-tenant-name", tenant.name);

  // Check auth cookie (skip for /login and /not-found-tenant)
  if (pathname !== "/login" && pathname !== "/not-found-tenant") {
    const authCookie = request.cookies.get("markit-auth");
    if (!authCookie?.value) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
