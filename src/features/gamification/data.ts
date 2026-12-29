import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { rewardsSchema } from "./index";

export async function getRewards() {
  const db = await createServerSupabaseClient();
  const { data, error } = await db.rpc("reward_summary");
  // Older deployments can continue teaching while migrations roll out.
  const result = rewardsSchema.safeParse(data);
  if (error || !result.success) {
    console.warn(
      "Reward summary unavailable",
      error?.code ?? "invalid response",
    );
    return null;
  }
  return result.data;
}
