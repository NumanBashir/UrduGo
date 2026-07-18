import { type NextRequest, NextResponse } from "next/server";

import { sanitizePostAuthPath } from "@/features/auth/routes";
import { createServerSupabaseClient } from "@/lib/supabase/server";

function noStoreRedirect(url: URL) {
  const response = NextResponse.redirect(url);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const nextPath = sanitizePostAuthPath(
    request.nextUrl.searchParams.get("next"),
  );

  if (code) {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return noStoreRedirect(new URL(nextPath, request.nextUrl.origin));
    }
  }

  const errorUrl = new URL("/auth/error", request.nextUrl.origin);
  errorUrl.searchParams.set("reason", code ? "exchange" : "missing-code");
  errorUrl.searchParams.set("next", nextPath);
  return noStoreRedirect(errorUrl);
}
