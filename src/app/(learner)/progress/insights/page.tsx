import Link from "next/link";
import { redirect } from "next/navigation";
import { requireViewer } from "@/features/auth/data-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { learnerSchema, period, type Query } from "@/features/progress";
import { Filters } from "@/features/progress/period";
import { LearnerInsights } from "@/features/progress/insights";
import { Card } from "@/components/ui";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  const viewer = await requireViewer("/progress/insights");
  if (!viewer.onboardingCompletedAt) redirect("/onboarding");
  const days = period((await searchParams).days);
  const db = await createServerSupabaseClient();
  const { data, error } = await db.rpc("learner_analytics", {
    window_days: days,
  });
  const result = learnerSchema.safeParse(data);
  return (
    <div className="grid min-w-0 gap-6">
      <Link href="/progress" className="text-primary font-bold underline">
        Back to progress
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-title">Skills and trends</h1>
        <Filters days={days} />
      </div>
      {error || !result.success ? (
        <Card>
          Study insights are temporarily unavailable. Your lessons are still
          available.
        </Card>
      ) : (
        <LearnerInsights data={result.data} />
      )}
    </div>
  );
}
