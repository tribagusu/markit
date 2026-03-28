import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAuthFromCookie, COOKIE_NAME } from "@/lib/auth";
import { getTenantFromHeaders } from "@/lib/tenant";
import AuthenticatedShell from "@/components/authenticated-shell";

export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const authCookie = cookieStore.get(COOKIE_NAME)?.value;
  const auth = getAuthFromCookie(authCookie);

  if (!auth) {
    redirect("/login");
  }

  const tenant = await getTenantFromHeaders();

  return <AuthenticatedShell auth={auth} tenant={tenant}>{children}</AuthenticatedShell>;
}
