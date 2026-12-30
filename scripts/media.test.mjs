import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { saveMedia, verifyMedia } from "./media.mjs";
test("separate backup copies, verifies and detects changed, missing and escaped media", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "urdugo-media-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const source = join(root, "originals"),
    target = join(root, "backup");
  const entry = {
    bucket: "public-media",
    path: "curriculum/one.png",
    size: 4,
    mime: "image/png",
  };
  await mkdir(join(source, entry.bucket, "curriculum"), { recursive: true });
  await writeFile(join(source, entry.bucket, entry.path), "test");
  assert.equal(await saveMedia([entry], source, target), 1);
  await writeFile(join(target, entry.bucket, entry.path), "oops");
  await assert.rejects(verifyMedia(target), /checksum/);
  await rm(join(target, entry.bucket, entry.path));
  await assert.rejects(verifyMedia(target), /ENOENT/);
  await assert.rejects(
    saveMedia([{ ...entry, path: "../escape" }], source, join(root, "bad")),
  );
  await symlink(target, join(source, entry.bucket, "outside"));
  await assert.rejects(
    saveMedia(
      [{ ...entry, path: "outside/manifest.json" }],
      source,
      join(root, "escaped"),
    ),
    /Invalid media path/,
  );
});
