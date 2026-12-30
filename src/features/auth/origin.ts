import "server-only";
import { headers } from "next/headers";
import { serverEnvironment } from "@/lib/env/server";

export async function getRequestOrigin() {
  const configured = new URL(serverEnvironment.NEXT_PUBLIC_APP_URL).origin;
  const incoming = (await headers()).get("origin");
  const destinations = [
    configured,
    ...[process.env.VERCEL_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]
      .filter(Boolean)
      .map((host) => "https://" + host),
  ];
  return incoming && destinations.includes(incoming) ? incoming : configured;
}
