import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";

import { createServerSupabaseClient } from "@/lib/supabase/server";

import { buildSignInPath } from "./routes";

export type AuthenticatedViewer = {
  id: string;
  email: string | null;
  displayName: string;
  avatarPath: string | null;
  ageConfirmed13Plus: boolean;
  onboardingCompletedAt: string | null;
};

export const getCurrentViewer = cache(
  async (): Promise<AuthenticatedViewer | null> => {
    const supabase = await createServerSupabaseClient();
    const { data: claimsData, error: claimsError } =
      await supabase.auth.getClaims();
    const claims = claimsData?.claims;
    const subject = claims?.sub;

    if (claimsError || typeof subject !== "string") {
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from("learner_profiles")
      .select(
        "display_name, avatar_path, age_confirmed_13_plus, onboarding_completed_at",
      )
      .eq("id", subject)
      .maybeSingle();

    if (profileError) {
      throw profileError;
    }

    const claimEmail = claims?.email;

    return {
      id: subject,
      email: typeof claimEmail === "string" ? claimEmail : null,
      displayName: profile?.display_name ?? "Learner",
      avatarPath: profile?.avatar_path ?? null,
      ageConfirmed13Plus: profile?.age_confirmed_13_plus ?? false,
      onboardingCompletedAt: profile?.onboarding_completed_at ?? null,
    };
  },
);

export async function requireViewer(nextPath = "/home") {
  const viewer = await getCurrentViewer();

  if (!viewer) {
    redirect(buildSignInPath(nextPath));
  }

  return viewer;
}

export const currentViewerIsAdmin = cache(async () => {
  const viewer = await getCurrentViewer();

  if (!viewer) {
    return false;
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", viewer.id)
    .eq("role", "admin")
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data?.role === "admin";
});

export async function requireAdminViewer() {
  const viewer = await requireViewer("/admin");

  if (!(await currentViewerIsAdmin())) {
    redirect("/home?notice=admin-required");
  }

  return viewer;
}
