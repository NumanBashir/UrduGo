import { z } from "zod";
import { fields } from "./catalog";

const revision = z.number().int().positive();
const note = z.string().trim().max(500).optional();
const source = z.strictObject({
  source: z.string().min(1).max(2_000_000),
  unit: z.union([z.uuid(), z.literal("")]),
  file: z.string().max(255),
});
const entry = z.record(
  z.string().regex(/^[a-z][a-z0-9_]*$/),
  z.union([
    z.string().max(10000),
    z.number(),
    z.boolean(),
    z.null(),
    z.record(z.string(), z.json()),
    z.array(z.json()).max(500),
  ]),
);
const catalog = z
  .record(z.string(), z.array(entry).max(50000))
  .refine(
    (c) =>
      Object.keys(c).length === Object.keys(fields).length &&
      Object.keys(fields).every((k) => Object.hasOwn(c, k)),
  );
const empty = z.strictObject({});
export const workspaceCommand = z.discriminatedUnion("command", [
  z.strictObject({
    command: z.literal("read"),
    revision: z.literal(0),
    payload: empty,
  }),
  z.strictObject({ command: z.literal("version"), revision, payload: empty }),
  z.strictObject({
    command: z.literal("draft"),
    revision,
    payload: z.strictObject({ catalog, note }),
  }),
  z.strictObject({
    command: z.literal("release"),
    revision,
    payload: z.strictObject({ note }),
  }),
  z.strictObject({
    command: z.literal("restore"),
    revision,
    payload: z.strictObject({ revision, note }),
  }),
  z.strictObject({
    command: z.literal("resolve"),
    revision,
    payload: z.strictObject({
      id: z.uuid(),
      resolution: z.string().trim().min(1).max(1000),
    }),
  }),
  z.strictObject({
    command: z.literal("reopen"),
    revision,
    payload: z.strictObject({ id: z.uuid() }),
  }),
  z.strictObject({
    command: z.enum(["preview", "import"]),
    revision,
    payload: source,
  }),
]);

export async function boundedBody(request: Request, max: number) {
  const reader = request.body?.getReader();
  if (!reader) throw Error("Empty request.");
  let length = 0;
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > max) {
        await reader.cancel();
        throw Error("Request too large.");
      }
      chunks.push(new Uint8Array(value));
    }
  } finally {
    reader.releaseLock();
  }
  return new Response(new Blob(chunks), {
    headers: { "content-type": request.headers.get("content-type") ?? "" },
  });
}
