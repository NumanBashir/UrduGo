import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

import { getSupabaseEnvironment } from "@/lib/env/supabase";

import { isProtectedRoute, sanitizePostAuthPath } from "@/features/auth/routes";

import type { Database } from "./database.types";

function copyAuthResponse(source: NextResponse, target: NextResponse) {
  source.cookies.getAll().forEach((cookie) => target.cookies.set(cookie));

  for (const headerName of ["cache-control", "expires", "pragma"]) {
    const value = source.headers.get(headerName);
    if (value) target.headers.set(headerName, value);
  }

  return target;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const environment = getSupabaseEnvironment();

  const supabase = createServerClient<Database>(
    environment.NEXT_PUBLIC_SUPABASE_URL,
    environment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headersToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );

          supabaseResponse = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
          Object.entries(headersToSet).forEach(([name, value]) =>
            supabaseResponse.headers.set(name, value),
          );
        },
      },
    },
  );

  const pathname = request.nextUrl.pathname;
  // Protected pages still check the live user and profile in requireViewer.
  // Match that live check on sign-in to avoid redirecting a revoked session.
  const isAuthenticated =
    pathname === "/sign-in"
      ? !!(await supabase.auth.getUser()).data.user
      : !!(await supabase.auth.getClaims()).data?.claims.sub;

  if (isProtectedRoute(pathname) && !isAuthenticated) {
    const signInUrl = request.nextUrl.clone();
    signInUrl.pathname = "/sign-in";
    signInUrl.search = "";
    signInUrl.searchParams.set(
      "next",
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
    );

    return copyAuthResponse(supabaseResponse, NextResponse.redirect(signInUrl));
  }

  if (pathname === "/sign-in" && isAuthenticated) {
    const destination = new URL(
      sanitizePostAuthPath(request.nextUrl.searchParams.get("next")),
      request.url,
    );

    return copyAuthResponse(
      supabaseResponse,
      NextResponse.redirect(destination),
    );
  }

  return supabaseResponse;
}
