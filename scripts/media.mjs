import { createHash } from "node:crypto";
import { mkdir, readFile, realpath, writeFile } from "node:fs/promises";
import { resolve, dirname, sep } from "node:path";
import { z } from "zod";

const object = z.object({
  bucket: z.enum(["public-media", "private-media"]),
  path: z
    .string()
    .min(1)
    .max(500)
    .refine((name) =>
      name
        .split("/")
        .every(
          (part) => /^[\w.-]+$/.test(part) && part !== ".." && part !== ".",
        ),
    ),
  size: z.number().int().positive(),
  mime: z.string().min(1),
});
const manifest = z.strictObject({
  version: z.literal(1),
  files: z.array(object.extend({ sha256: z.string().regex(/^[a-f0-9]{64}$/) })),
});
async function checkedBytes(root, entry) {
  const base = await realpath(root);
  const path = await realpath(resolve(base, entry.bucket, entry.path));
  if (!path.startsWith(base + sep)) throw Error("Invalid media path");
  const bytes = await readFile(path);
  if (bytes.length !== entry.size) throw Error("Media size mismatch");
  return { bytes, sha256: createHash("sha256").update(bytes).digest("hex") };
}
export async function saveMedia(inventory, source, target) {
  const files = [];
  const seen = new Set();
  await mkdir(target, { mode: 0o700 });
  for (const entry of z.array(object).parse(inventory)) {
    const { bytes, sha256 } = await checkedBytes(source, entry);
    const output = resolve(target, entry.bucket, entry.path);
    if (seen.has(output)) throw Error("Duplicate media path");
    seen.add(output);
    await mkdir(dirname(output), { recursive: true, mode: 0o700 });
    await writeFile(output, bytes, { flag: "wx", mode: 0o600 });
    files.push({ ...entry, sha256 });
  }
  await writeFile(
    resolve(target, "manifest.json"),
    JSON.stringify({ version: 1, files }, null, 2),
    { flag: "wx", mode: 0o600 },
  );
  return verifyMedia(target);
}
export async function verifyMedia(root) {
  const { files } = manifest.parse(
    JSON.parse(await readFile(resolve(root, "manifest.json"), "utf8")),
  );
  for (const item of files) {
    const { sha256 } = await checkedBytes(root, item);
    if (sha256 !== item.sha256) throw Error("Media checksum mismatch");
  }
  return files.length;
}
