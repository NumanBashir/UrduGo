"use server";

import { allowAuth } from "./limits";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { serverEnvironment } from "@/lib/env/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

import { requireViewer } from "./data-access";
import { getRequestOrigin } from "./origin";
import { sanitizePostAuthPath } from "./routes";
import type { AuthFormState, ProfileFormState } from "./types";
import { emailOtpSchema, emailSignInSchema, profileSchema } from "./validation";

function emailFieldError(error: { issues: Array<{ message: string }> }) {
  return error.issues[0]?.message ?? "Enter a valid email address.";
}

function isRateLimitError(code: string | undefined) {
  return (
    code === "over_email_send_rate_limit" || code === "over_request_rate_limit"
  );
}

export async function requestEmailOtpAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = emailSignInSchema.safeParse({ email: formData.get("email") });

  if (!parsed.success) {
    return {
      status: "error",
      fieldErrors: { email: emailFieldError(parsed.error) },
    };
  }

  if (!allowAuth("send", parsed.data.email))
    return {
      status: "error",
      message: "Please wait a minute before requesting another code.",
    };
  const nextPath = sanitizePostAuthPath(String(formData.get("next") ?? ""));
  const origin = await getRequestOrigin();
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
      shouldCreateUser: true,
    },
  });

  if (error) {
    return {
      status: "error",
      email: parsed.data.email,
      message: isRateLimitError(error.code)
        ? "Too many codes were requested. Wait a little while, then try again."
        : "We could not send a code right now. Please try again.",
    };
  }

  return {
    status: "success",
    email: parsed.data.email,
    message: "A secure sign-in email is on its way.",
  };
}

export async function verifyEmailOtpAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = emailOtpSchema.safeParse({
    email: formData.get("email"),
    token: formData.get("token"),
  });

  if (!parsed.success) {
    const issues = parsed.error.flatten().fieldErrors;
    return {
      status: "error",
      email: String(formData.get("email") ?? ""),
      fieldErrors: {
        email: issues.email?.[0],
        token: issues.token?.[0],
      },
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!allowAuth("verify", parsed.data.email))
    return {
      status: "error",
      message: "Please wait a minute before trying another code.",
    };
  const { error } = await supabase.auth.verifyOtp({
    email: parsed.data.email,
    token: parsed.data.token,
    type: "email",
  });

  if (error) {
    return {
      status: "error",
      email: parsed.data.email,
      message:
        error.code === "otp_expired" || error.code === "token_expired"
          ? "That code has expired. Request a new one and try again."
          : "That code is invalid or has already been used.",
    };
  }

  redirect(sanitizePostAuthPath(String(formData.get("next") ?? "")));
}

export async function signInWithGoogleAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  if (
    !allowAuth(
      "google",
      (await headers()).get("x-vercel-forwarded-for") ?? "local",
    )
  )
    return {
      status: "error",
      message: "Please wait a minute before trying again.",
    };
  if (!serverEnvironment.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED) {
    return {
      status: "error",
      message: "Google sign-in is not configured yet. Please use email.",
    };
  }

  const nextPath = sanitizePostAuthPath(String(formData.get("next") ?? ""));
  const origin = await getRequestOrigin();
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
      scopes: "openid email profile",
    },
  });

  if (error || !data.url) {
    return {
      status: "error",
      message:
        error?.code === "validation_failed"
          ? "Google sign-in still needs its provider credentials configured."
          : "Google sign-in could not start. Please try again or use email.",
    };
  }

  redirect(data.url);
}

export async function signOutAction() {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/sign-in?notice=signed-out");
}

export async function updateProfileAction(
  _previousState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const viewer = await requireViewer("/profile");
  const parsed = profileSchema.safeParse({
    displayName: formData.get("displayName"),
    ageConfirmed: formData.get("ageConfirmed"),
  });

  if (!parsed.success) {
    const issues = parsed.error.flatten().fieldErrors;
    return {
      status: "error",
      fieldErrors: {
        displayName: issues.displayName?.[0],
        ageConfirmed: issues.ageConfirmed?.[0],
      },
    };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("learner_profiles")
    .update({
      display_name: parsed.data.displayName,
      age_confirmed_13_plus: true,
    })
    .eq("id", viewer.id);

  if (error) {
    return {
      status: "error",
      message: "Your profile could not be saved. Please try again.",
    };
  }

  return {
    status: "success",
    message: "Your profile has been saved.",
  };
}
