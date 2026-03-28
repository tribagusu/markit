import { headers } from "next/headers";
import { Tenant } from "./types";

export async function getTenantFromHeaders(): Promise<Tenant> {
  const h = await headers();
  return {
    id: h.get("x-tenant-id") || "t3",
    slug: h.get("x-tenant-slug") || "demo",
    name: h.get("x-tenant-name") || "Demo College",
  };
}
