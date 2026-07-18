import type { EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";

import { sanitizePostAuthPath } from "@/features/auth/routes";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const emailOtpTypes = new Set<EmailOtpType>([
  "email",
  "invite",
  "magiclink",
  "recovery",
  "signup",
  "email_change",
]);

function isEmailOtpType(value: string | null): value is EmailOtpType {
  return value !== null && emailOtpTypes.has(value as EmailOtpType);
}

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  const nextPath = sanitizePostAuthPath(
    request.nextUrl.searchParams.get("next"),
  );

  if (tokenHash && isEmailOtpType(type)) {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });

    if (!error) {
      const response = NextResponse.redirect(
        new URL(nextPath, request.nextUrl.origin),
      );
      response.headers.set("Cache-Control", "private, no-store");
      return response;
    }
  }

  const errorUrl = new URL("/auth/error", request.nextUrl.origin);
  errorUrl.searchParams.set("reason", "expired-link");
  errorUrl.searchParams.set("next", nextPath);
  return NextResponse.redirect(errorUrl);
}
