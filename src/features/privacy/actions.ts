"use server";

import { redirect } from "next/navigation";
import { requireViewer } from "@/features/auth/data-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function deleteAccount(_state: string, form: FormData) {
  const viewer = await requireViewer("/profile");
  const confirmation = form.get("confirmation");
  if (
    form.get("account") !== viewer.id ||
    confirmation !== "DELETE MY ACCOUNT" ||
    form.get("understood") !== "yes"
  )
    return "Check the account and type DELETE MY ACCOUNT to confirm.";
  const db = await createServerSupabaseClient();
  const { data, error } = await db.rpc("delete_my_account", {
    account_id: viewer.id,
    confirmation,
  });
  if (error?.code === "PT401")
    return "Sign out, sign back in and confirm within 10 minutes.";
  if (error || data !== true)
    return "Deletion could not be confirmed. Refresh your profile before trying again.";
  await db.auth.signOut({ scope: "local" });
  redirect("/sign-in?notice=deleted");
}
