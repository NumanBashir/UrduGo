import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const root = ".next/static";
const files = (await readdir(root, { recursive: true })).filter((f) =>
  /\.(js|map|css)$/.test(f),
);
if (!files.length) throw Error("Build the app before checking browser assets.");
const forbidden =
  /sb_secret_[a-zA-Z0-9_-]{10,}|-----BEGIN (?:RSA |EC )?PRIVATE KEY-----|postgres(?:ql)?:\/\/[^\s/@:]+:[^\s/@]+@/;
for (const file of files) {
  const text = await readFile(join(root, file), "utf8");
  const privileged = Array.from(
    text.matchAll(/eyJ[\w-]+\.([\w-]+)\.[\w-]+/g),
  ).some(([, payload]) => {
    try {
      return (
        JSON.parse(Buffer.from(payload, "base64url").toString()).role ===
        "service_role"
      );
    } catch {
      return false;
    }
  });
  if (privileged || forbidden.test(text))
    throw Error(
      "Potential private credential in client assets. Deployment blocked.",
    );
}
console.log("Checked browser assets", files.length);
