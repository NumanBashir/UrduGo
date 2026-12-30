import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PrivacyControls } from "./controls";
import { deleteAccount } from "./actions";
import { sameOrigin } from "@/lib/request";
import { allowAuth } from "@/features/auth/limits";
import { parseSupabaseEnvironment } from "@/lib/env/schema";
import { workspaceCommand, boundedBody } from "@/features/admin/requests";
import { GET } from "@/app/api/health/route";
import { onRequestError } from "@/instrumentation";

vi.mock("@/features/auth/data-access", () => ({
  requireViewer: async () => ({ id: "owner" }),
}));
const rpc = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: async () => ({ rpc }),
}));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  rpc.mockReset();
});
it("requires a separate confirmation and allows cancellation", async () => {
  const user = userEvent.setup();
  render(<PrivacyControls id="owner" email="learner@example.test" />);
  await user.click(screen.getByText("Delete account and learning history"));
  expect(screen.getByRole("checkbox")).toBeRequired();
  expect(screen.getByRole("textbox")).toBeRequired();
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.queryByRole("checkbox")).toBeNull();
  expect(rpc).not.toHaveBeenCalled();
});
it("checks account binding, acknowledgement, phrase and reauthentication", async () => {
  const form = new FormData();
  form.set("account", "someone else");
  form.set("confirmation", "DELETE MY ACCOUNT");
  form.set("understood", "yes");
  await deleteAccount("", form);
  form.set("account", "owner");
  form.delete("understood");
  await deleteAccount("", form);
  form.set("understood", "yes");
  form.set("confirmation", "DELETE");
  await deleteAccount("", form);
  expect(rpc).not.toHaveBeenCalled();
  form.set("confirmation", "DELETE MY ACCOUNT");
  rpc.mockResolvedValue({ error: { code: "PT401" } });
  expect(await deleteAccount("", form)).toContain("10 minutes");
  expect(rpc).toHaveBeenCalledWith("delete_my_account", {
    account_id: "owner",
    confirmation: "DELETE MY ACCOUNT",
  });
});
it("requires the same host and scheme for exports and admin requests", () => {
  const check = (origin: string) =>
    sameOrigin(
      new Request("https://urdugo.test/profile/export", {
        headers: { origin },
      }),
    );
  expect(check("https://urdugo.test")).toBe(true);
  expect(check("http://urdugo.test")).toBe(false);
  expect(check("https://urdugo.test.invalid")).toBe(false);
});
it("throttles repeated OTP requests without blocking verification", () => {
  for (let i = 0; i < 3; i++)
    expect(allowAuth("send", "A@example.test", i)).toBe(true);
  expect(allowAuth("send", "a@example.test", 5)).toBe(false);
  expect(allowAuth("verify", "a@example.test", 5)).toBe(true);
  expect(allowAuth("send", "a@example.test", 60000)).toBe(true);
});
it("rejects privileged public keys", () => {
  expect(() =>
    parseSupabaseEnvironment({
      NEXT_PUBLIC_SUPABASE_URL: "https://example.test",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_secret_" + "x".repeat(25),
    }),
  ).toThrow();
});
it("rejects oversized streams and invalid workspace mutations", async () => {
  await expect(
    boundedBody(
      new Request("https://example.test", {
        method: "POST",
        body: "x".repeat(90),
      }),
      80,
    ),
  ).rejects.toThrow("too large");
  const command = {
    revision: 1,
    command: "preview",
    payload: { source: "{}", unit: "", file: "Pasted JSON" },
  };
  expect(workspaceCommand.safeParse(command).success).toBe(true);
  expect(
    workspaceCommand.safeParse({ ...command, command: "draft" }).success,
  ).toBe(false);
  expect(workspaceCommand.safeParse({ ...command, revision: -1 }).success).toBe(
    false,
  );
  expect(
    workspaceCommand.safeParse({ ...command, command: "bulk" }).success,
  ).toBe(false);
});
it("health exposes only a coarse status and never caches it", async () => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.test");
  vi.stubEnv(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    "sb_publishable_test_value",
  );
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(Response.json(true))
      .mockRejectedValueOnce(Error("private message")),
  );
  const ok = await GET();
  expect(ok.status).toBe(200);
  expect(ok.headers.get("cache-control")).toBe("no-store");
  const unavailable = await GET();
  expect(unavailable.status).toBe(503);
  expect(await unavailable.json()).toEqual({ status: "unavailable" });
});
it("omits messages, URLs and request headers from error telemetry", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  await onRequestError(
    ...([
      Error("private"),
      { path: "private", headers: { cookie: "private" } },
      { routeType: "render", routerKind: "App Router" },
    ] as unknown as Parameters<typeof onRequestError>),
  );
  expect(log).toHaveBeenCalledOnce();
  expect(JSON.stringify(log.mock.calls)).not.toContain("private");
});
