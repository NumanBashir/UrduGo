"use client";
import { useActionState, useState } from "react";
import { Button, Card } from "@/components/ui";
import { deleteAccount } from "./actions";

function Confirmation({
  id,
  email,
  onCancel,
}: {
  id: string;
  email: string;
  onCancel: () => void;
}) {
  const [message, action, pending] = useActionState(deleteAccount, "");
  return (
    <form
      action={action}
      className="border-danger rounded-control grid gap-4 border p-4"
    >
      <h3 className="text-heading">Permanently delete your account?</h3>
      <p className="break-words">
        You will lose access to <strong className="break-all">{email}</strong>{" "}
        on UrduGo. This removes your profile, learning history, XP, badges,
        reports and roles. Shared curriculum remains. Existing backups may
        retain older copies until they expire.
      </p>
      <p>
        For your protection, sign in within 10 minutes of deleting. This cannot
        be undone.
      </p>
      <input type="hidden" name="account" value={id} />
      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          className="mt-1 size-5 shrink-0"
          name="understood"
          value="yes"
          required
        />
        I understand that my account and learning history will be removed.
      </label>
      <label className="grid min-w-0 gap-2 font-semibold">
        Type DELETE MY ACCOUNT
        <input
          className="border-border-strong rounded-control min-h-touch w-full min-w-0 border px-3"
          name="confirmation"
          autoComplete="off"
          required
          pattern="DELETE MY ACCOUNT"
          maxLength={17}
        />
      </label>
      {message && (
        <p role="alert" className="text-danger">
          {message}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" disabled={pending} onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="danger" type="submit" loading={pending}>
          Permanently delete account
        </Button>
      </div>
    </form>
  );
}
export function PrivacyControls({ id, email }: { id: string; email: string }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  async function download() {
    setBusy(true);
    setStatus("");
    try {
      const response = await fetch("/profile/export", {
        method: "POST",
        cache: "no-store",
        redirect: "error",
      });
      if (response.status === 429) {
        setStatus("Please wait a minute before downloading again.");
        return;
      }
      if (
        !response.ok ||
        !response.headers.get("content-type")?.startsWith("application/json")
      )
        throw Error();
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = "urdugo-data.json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      setStatus("Download started. Keep your copy private.");
    } catch {
      setStatus("Download unavailable. Refresh your profile and try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Card className="grid min-w-0 gap-4">
      <h2 className="text-heading">Your data and privacy</h2>
      <p className="text-muted">
        Download a private JSON copy of your profile, preferences, answers,
        reports and progress.
      </p>
      <div>
        <Button variant="secondary" loading={busy} onClick={download}>
          Download my data
        </Button>
        <p role="status" className="mt-2 text-sm">
          {status}
        </p>
      </div>
      {confirming ? (
        <Confirmation
          id={id}
          email={email}
          onCancel={() => setConfirming(false)}
        />
      ) : (
        <button
          className="min-h-touch text-danger text-left font-semibold underline"
          type="button"
          onClick={() => setConfirming(true)}
        >
          Delete account and learning history
        </button>
      )}
    </Card>
  );
}
