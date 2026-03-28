"use client";

import { ReactNode } from "react";
import { AuthState, Tenant } from "@/lib/types";
import { StoreProvider } from "@/lib/store";
import Sidebar from "@/components/sidebar";

export default function AuthenticatedShell({
  auth,
  tenant,
  children,
}: {
  auth: AuthState;
  tenant: Tenant;
  children: ReactNode;
}) {
  return (
    <StoreProvider>
      <div className="flex h-full">
        <Sidebar auth={auth} tenantName={tenant.name} />
        <main className="flex-1 lg:ml-0 mt-14 lg:mt-0 overflow-y-auto">
          <div className="p-6 sm:p-8 max-w-6xl mx-auto">{children}</div>
        </main>
      </div>
    </StoreProvider>
  );
}
