"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireViewer } from "@/features/auth/data-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";
async function viewer() {
  const user = await requireViewer("/progress");
  if (!user.onboardingCompletedAt) throw Error("Finish onboarding first.");
  return user;
}
export async function setZone(zone: string, initial = false) {
  await viewer();
  if (typeof zone !== "string" || zone.length > 100) return false;
  const db = await createServerSupabaseClient();
  const { error } = await db.rpc("set_study_timezone", {
    zone_name: zone,
    only_if_unset: initial,
  });
  if (error) return false;
  revalidatePath("/home");
  revalidatePath("/progress");
  return true;
}
export async function savePreference(_previous: string, form: FormData) {
  const user = await viewer();
  const mode = form.get("mode");
  if (mode === "zone") {
    if (!(await setZone(String(form.get("zone")))))
      return "Unable to save that time zone.";
    redirect("/progress?notice=zone-saved#study-zone");
  }
  if (mode !== "join" && mode !== "leave")
    return "Choose a leaderboard setting.";
  const db = await createServerSupabaseClient();
  const { error } = await db
    .from("learner_preferences")
    .update({ leaderboard_opt_in: mode === "join" })
    .eq("user_id", user.id)
    .select("leaderboard_opt_in")
    .single();
  if (error) return "Unable to save. Please try again.";
  revalidatePath("/progress");
  redirect(
    mode === "join"
      ? "/progress?notice=joined#weekly-board"
      : "/progress?notice=left#weekly-board",
  );
}
