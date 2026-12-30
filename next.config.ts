import type { NextConfig } from "next";

// Abort before Next can inline a privileged credential into a public bundle.
for (const [key, value] of Object.entries(process.env)) {
  if (!key.startsWith("NEXT_PUBLIC_") || !value) continue;
  if (
    /SERVICE_ROLE|SECRET|PASSWORD|PRIVATE_KEY/.test(key) ||
    value.startsWith("sb_secret_") ||
    (key === "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY" &&
      !/^sb_publishable_[A-Za-z0-9_-]+$/.test(value))
  )
    throw new Error("Unsafe public environment configuration.");
}
const nextConfig: NextConfig = {
  distDir: process.env.URDUGO_E2E === "true" ? ".next-e2e" : ".next",
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
