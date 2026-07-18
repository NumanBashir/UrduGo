import type { ReactNode } from "react";

import { AdminShell } from "@/components/layout/admin-shell";
import { requireAdminViewer } from "@/features/auth/data-access";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const viewer = await requireAdminViewer();

  return (
    <AdminShell viewer={{ displayName: viewer.displayName }}>
      {children}
    </AdminShell>
  );
}
