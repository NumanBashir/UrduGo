import { describe, expect, it } from "vitest";

import {
  buildSignInPath,
  isProtectedRoute,
  sanitizePostAuthPath,
} from "./routes";

describe("authentication routes", () => {
  it("recognizes learner and admin route trees", () => {
    expect(isProtectedRoute("/home")).toBe(true);
    expect(isProtectedRoute("/learn/lesson-id/session")).toBe(true);
    expect(isProtectedRoute("/admin/curriculum")).toBe(true);
    expect(isProtectedRoute("/showcase")).toBe(false);
  });

  it("allows only known internal post-authentication destinations", () => {
    expect(sanitizePostAuthPath("/profile?updated=true")).toBe(
      "/profile?updated=true",
    );
    expect(sanitizePostAuthPath("/learn/lesson-id")).toBe("/learn/lesson-id");
    expect(sanitizePostAuthPath("https://evil.example")).toBe("/home");
    expect(sanitizePostAuthPath("//evil.example/admin")).toBe("/home");
    expect(sanitizePostAuthPath("/showcase")).toBe("/home");
  });

  it("encodes a safe return destination in the sign-in URL", () => {
    expect(buildSignInPath("/admin?tab=lessons")).toBe(
      "/sign-in?next=%2Fadmin%3Ftab%3Dlessons",
    );
  });
});
