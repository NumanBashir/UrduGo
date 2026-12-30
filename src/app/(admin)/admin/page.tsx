import { requireAdminViewer } from "@/features/auth/data-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { WorkspaceEditor } from "@/features/admin/workspace";
import type { Workspace } from "@/features/admin/catalog";
import { Card } from "@/components/ui";

export default async function AdminPage() {
  await requireAdminViewer();
  const db = await createServerSupabaseClient();
  const { data, error } = await db.rpc("admin_curriculum", { command: "read" });
  if (error?.code === "PGRST202")
    return (
      <Card>
        Apply the Phase 11 curriculum migration before opening the workspace.
      </Card>
    );
  if (error) throw new Error("UrduGo data is temporarily unavailable.");
  return <WorkspaceEditor initial={data as unknown as Workspace} />;
}
