import { execFileSync } from "node:child_process";
import { mkdir, writeFile, rename, realpath } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { saveMedia, verifyMedia } from "./media.mjs";

process.umask(0o077);
const run = (program, args) =>
  execFileSync(program, args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 128 * 1024 * 1024,
  });
const query = (sql) =>
  JSON.parse(
    run("psql", ["-X", "-w", "-A", "-t", "-v", "ON_ERROR_STOP=1", "-c", sql]),
  );
async function backup() {
  const { PGSERVICE, URDUGO_BACKUPS, URDUGO_ORIGINALS } = process.env;
  if (!PGSERVICE || !URDUGO_BACKUPS || !URDUGO_ORIGINALS) throw Error();
  const root = await realpath(URDUGO_BACKUPS),
    originals = await realpath(URDUGO_ORIGINALS);
  for (const dir of [process.cwd(), originals])
    if (root === dir || root.startsWith(dir + sep)) throw Error();
  const name = new Date().toISOString().replaceAll(":", "-");
  const temp = resolve(root, name + ".partial");
  await mkdir(temp, { mode: 0o700 });
  // All connection information comes from libpq configuration, never argv.
  const dump = resolve(temp, "database.dump");
  run("pg_dump", [
    "-w",
    "--format=custom",
    "--schema=public",
    "--schema=private",
    "--schema=auth",
    "--schema=supabase_migrations",
    "--file",
    dump,
  ]);
  const list = run("pg_restore", ["--list", dump]);
  for (const relation of [
    "public lesson_progress",
    "public user_roles",
    "public content_reports",
    "private curriculum_revisions",
    "auth users",
  ])
    if (!list.includes("TABLE DATA " + relation + " ")) throw Error();
  const catalog = query("select private.read_catalog()");
  if (!catalog.lessons?.length) throw Error();
  await writeFile(
    resolve(temp, "curriculum.json"),
    JSON.stringify(catalog, null, 2),
    { flag: "wx" },
  );
  // Include replaced files and draft-only uploads as well as current assets.
  const inventory = query(
    `select coalesce(jsonb_agg(jsonb_build_object('bucket',bucket_id,'path',name,'size',(metadata->>'size')::bigint,'mime',metadata->>'mimetype') order by bucket_id,name),'[]') from storage.objects where bucket_id in ('public-media','private-media')`,
  );
  for (const asset of catalog.media_assets) {
    if (
      !inventory.some(
        (i) =>
          i.path === asset.storage_path &&
          i.bucket === asset.storage_bucket &&
          i.size === asset.byte_size &&
          i.mime === asset.mime_type,
      )
    )
      throw Error();
  }
  const count = await saveMedia(inventory, originals, resolve(temp, "media"));
  await rename(temp, resolve(root, name));
  console.log("Verified backup folder", name, "Media files", count);
}
try {
  if (process.argv[2] === "verify" && process.argv[3])
    console.log("Verified media files", await verifyMedia(process.argv[3]));
  else if (process.argv.length === 2) await backup();
  else throw Error();
} catch {
  console.error(
    "Backup check failed. Check PostgreSQL tools, service profile, backup directory and original media. Incomplete folders end in .partial.",
  );
  process.exitCode = 1;
}
