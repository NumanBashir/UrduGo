import { sameOrigin } from "@/lib/request";
import { boundedBody, workspaceCommand } from "@/features/admin/requests";
import { requireAdminViewer } from "@/features/auth/data-access";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/database.types";
import { planImport } from "@/features/admin/import";
import { inspectFile } from "@/features/admin/media";
import { checkRelease } from "@/features/admin/validation";
import type { Workspace } from "@/features/admin/catalog";
import { revalidatePath } from "next/cache";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response(null, { status: 403 });
  const type = request.headers.get("content-type")?.split(";")[0].trim();
  if (type !== "application/json" && type !== "multipart/form-data")
    return new Response(null, { status: 415 });
  await requireAdminViewer();
  const db = await createServerSupabaseClient();
  async function rpc(command: string, expected?: number, payload?: Json) {
    const { data, error } = await db.rpc("admin_curriculum", {
      command,
      expected,
      payload,
    });
    if (error)
      throw Error(
        error.code === "PT429"
          ? "Please wait a minute before saving again."
          : error.message.startsWith("Draft changed")
            ? "Draft changed. Reload before saving."
            : "The database rejected this change. Check the draft and try again.",
      );
    return data;
  }
  try {
    if (
      request.headers.get("content-type")?.startsWith("multipart/form-data")
    ) {
      const form = await (
        await boundedBody(request, 10485760 + 65536)
      ).formData();
      const file = form.get("file");
      if (!(file instanceof File) || file.size > 10485760)
        throw Error("Choose a file up to 10 MB.");
      const kind = String(form.get("kind")),
        description = String(form.get("description") ?? "").trim();
      const bytes = new Uint8Array(await file.arrayBuffer());
      const ext = inspectFile(bytes, file.type, kind, description);
      const number = (k: string) => {
        const n = Number(form.get(k));
        if (!Number.isSafeInteger(n) || n < 1 || n > 2147483647)
          throw Error("Unable to read media metadata.");
        return n;
      };
      const meta =
        kind === "image"
          ? {
              width_px: number("width"),
              height_px: number("height"),
              alt_text: description,
            }
          : { duration_ms: number("duration"), transcript: description };
      const { data: path, error: authorization } = await db.rpc(
        "authorize_media_upload",
        { extension: ext },
      );
      if (authorization || !path)
        throw Error(
          authorization?.code === "PT429"
            ? "Upload limit reached. Try again in a minute."
            : "Upload not authorized.",
        );
      const { error } = await db.storage
        .from("public-media")
        .upload(path, bytes, { contentType: file.type, upsert: false });
      if (error) throw Error("Media upload failed. Try again.");
      return Response.json({
        ...meta,
        storage_bucket: "public-media",
        storage_path: path,
        asset_type: kind,
        byte_size: file.size,
        mime_type: file.type,
      });
    }
    const parsed = workspaceCommand.safeParse(
      await (await boundedBody(request, 4 * 1024 * 1024)).json(),
    );
    if (!parsed.success)
      throw Error("Invalid workspace request. Check the fields and try again.");
    const { command, revision, payload } = parsed.data;
    if (
      command === "release" ||
      command === "preview" ||
      command === "import"
    ) {
      const state = (await rpc("read")) as unknown as Workspace;
      if (state.revision !== revision)
        throw Error(
          "The draft has changed. Reload and compare before continuing.",
        );
      if (command === "release") checkRelease(state.catalog);
      else {
        let plan;
        try {
          plan = planImport(state.catalog, payload.source, payload.unit);
        } catch (error) {
          await rpc("rejected", revision, {
            file: payload.file ?? "Pasted JSON",
            error: "Invalid curriculum",
          });
          throw error;
        }
        if (command === "preview")
          return Response.json({ changes: plan.changes, catalog: plan.data });
        const result = await rpc(plan.operation, revision, {
          catalog: plan.data,
          file: payload.file ?? "Pasted JSON",
          changes: plan.changes,
          note: plan.changes.join(" · ").slice(0, 500),
        } as Json);
        return Response.json(result);
      }
    }
    const result = await rpc(command, revision, payload);
    if (command === "release") revalidatePath("/", "layout");
    return Response.json(result);
  } catch (e) {
    return Response.json(
      {
        error:
          e instanceof Error &&
          !(e instanceof SyntaxError) &&
          !(e instanceof TypeError)
            ? e.message.slice(0, 2000)
            : "Unable to update the workspace.",
      },
      { status: 400 },
    );
  }
}
