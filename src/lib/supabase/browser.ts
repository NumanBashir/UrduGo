"use client";

import { createBrowserClient } from "@supabase/ssr";

import { getSupabaseEnvironment } from "@/lib/env/supabase";

import type { Database } from "./database.types";

export function createBrowserSupabaseClient() {
  const environment = getSupabaseEnvironment();

  return createBrowserClient<Database>(
    environment.NEXT_PUBLIC_SUPABASE_URL,
    environment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}
