import { requireAdminViewer } from "@/features/auth/data-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { adminSchema, period, type Query } from "@/features/progress";
import { AdminReport } from "@/features/progress/admin";
import { Card } from "@/components/ui";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  await requireAdminViewer();
  const query = await searchParams;
  const days = period(query.days, true);
  const db = await createServerSupabaseClient();
  const { data, error } = await db.rpc("admin_analytics", {
    window_days: days,
  });
  const result = adminSchema.safeParse(data);
  if (error || !result.success)
    return (
      <Card>
        Analytics are temporarily unavailable. Check that the Phase 13 migration
        has been applied.
      </Card>
    );
  return <AdminReport lessons={result.data} query={query} days={days} />;
}
