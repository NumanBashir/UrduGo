import "server-only";
import { createHash } from "node:crypto";

// Fast instance-local backstop in front of Supabase Auth's project limits.
const attempts = new Map<string, { until: number; count: number }>();
export function allowAuth(
  action: "send" | "verify" | "google",
  identifier: string,
  now = Date.now(),
) {
  const key = createHash("sha256")
    .update(action + "|" + identifier.trim().toLowerCase())
    .digest("hex");
  const current = attempts.get(key);
  if (current && current.until > now)
    return ++current.count <= { send: 3, verify: 10, google: 15 }[action];
  if (attempts.size >= 4096) {
    for (const [id, value] of attempts)
      if (value.until <= now) attempts.delete(id);
    if (attempts.size >= 4096) attempts.delete(attempts.keys().next().value!);
  }
  attempts.set(key, { until: now + 60000, count: 1 });
  return true;
}
