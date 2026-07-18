import { describe, expect, it } from "vitest";

import { parseServerEnvironment, parseSupabaseEnvironment } from "./schema";

describe("server environment", () => {
  it("provides the local app URL when none is configured", () => {
    expect(parseServerEnvironment({ NODE_ENV: "test" })).toEqual({
      NODE_ENV: "test",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      NEXT_PUBLIC_GOOGLE_AUTH_ENABLED: false,
    });
  });

  it("rejects an invalid public app URL", () => {
    expect(() =>
      parseServerEnvironment({
        NODE_ENV: "test",
        NEXT_PUBLIC_APP_URL: "not-a-url",
      }),
    ).toThrow("Invalid server environment");
  });

  it("accepts a public Supabase URL and publishable key", () => {
    expect(
      parseSupabaseEnvironment({
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
          "sb_publishable_example_public_key",
      }),
    ).toEqual({
      NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_example_public_key",
    });
  });

  it("rejects missing Supabase configuration", () => {
    expect(() => parseSupabaseEnvironment({})).toThrow(
      "Invalid Supabase environment",
    );
  });
});
