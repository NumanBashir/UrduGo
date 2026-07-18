import type { ReactNode } from "react";

import { LearnerShell } from "@/components/layout/learner-shell";
import { requireViewer } from "@/features/auth/data-access";

export default async function LearnerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const viewer = await requireViewer("/home");

  return (
    <LearnerShell
      viewer={{ displayName: viewer.displayName, email: viewer.email }}
    >
      {children}
    </LearnerShell>
  );
}
