import { describe, expect, it } from "vitest";

import { parseServerEnvironment } from "./schema";

describe("server environment", () => {
  it("provides the local app URL when none is configured", () => {
    expect(parseServerEnvironment({ NODE_ENV: "test" })).toEqual({
      NODE_ENV: "test",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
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
});
