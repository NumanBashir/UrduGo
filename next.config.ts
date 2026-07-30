import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.URDUGO_E2E === "true" ? ".next-e2e" : ".next",
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
