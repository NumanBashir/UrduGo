import { getCurrentViewer } from "@/features/auth/data-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { sameOrigin } from "@/lib/request";
export async function POST(request: Request) {
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  };
  if (!sameOrigin(request)) return new Response(null, { status: 403, headers });
  if (!(await getCurrentViewer()))
    return new Response(null, { status: 401, headers });
  const db = await createServerSupabaseClient();
  const { data, error } = await db.rpc("export_learner_data");
  if (error || !data)
    return new Response(null, {
      status: error?.code === "PT429" ? 429 : 503,
      headers,
    });
  return Response.json(data, {
    headers: {
      ...headers,
      "Content-Disposition": 'attachment; filename="urdugo-data.json"',
    },
  });
}
