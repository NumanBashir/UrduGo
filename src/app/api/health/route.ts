import { getSupabaseEnvironment } from "@/lib/env/supabase";
export async function GET() {
  let ready = false;
  try {
    const env = getSupabaseEnvironment();
    const response = await fetch(
      new URL("/rest/v1/rpc/app_ready", env.NEXT_PUBLIC_SUPABASE_URL),
      {
        method: "POST",
        headers: {
          apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
          "Content-Type": "application/json",
        },
        body: "{}",
        cache: "no-store",
        signal: AbortSignal.timeout(3500),
      },
    );
    ready = response.ok && (await response.json()) === true;
  } catch {
    ready = false;
  }
  return Response.json(
    { status: ready ? "ok" : "unavailable" },
    { status: ready ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
