"use client";
import { useActionState, useEffect, useRef } from "react";
import { Button } from "@/components/ui";
import { savePreference, setZone } from "./actions";

export function DetectZone() {
  const sent = useRef(false);
  useEffect(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (zone && !sent.current) {
      sent.current = true;
      void setZone(zone, true).catch(() => false);
    }
  }, []);
  return null;
}
export function ZoneForm({
  zone,
  options,
}: {
  zone: string;
  options: string[];
}) {
  const [message, action, pending] = useActionState(savePreference, "");
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="mode" value="zone" />
      <label className="grid min-w-0 gap-2 font-semibold">
        Study time zone
        <select
          key={zone}
          className="rounded-control border-border-strong bg-surface min-h-12 w-full min-w-0 border px-3 font-normal"
          name="zone"
          defaultValue={zone}
        >
          {options.map((z) => (
            <option key={z} value={z}>
              {z.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </label>
      <p className="text-muted text-sm">
        Your day resets at local midnight. Previous study days keep their
        original dates.
      </p>
      <Button type="submit" variant="secondary" loading={pending}>
        Save time zone
      </Button>
      <p role="status">{message}</p>
    </form>
  );
}
export function Participation({ joined }: { joined: boolean }) {
  const [message, action, pending] = useActionState(savePreference, "");
  return (
    <form action={action} className="grid gap-3">
      <p className="text-muted text-sm">
        {joined
          ? "Other participants can see your display name and weekly XP. Leave to remove yourself immediately."
          : "You’re private. Joining shares only your display name and this week’s XP with other participants. You can leave at any time."}
      </p>
      <input type="hidden" name="mode" value={joined ? "leave" : "join"} />
      <Button
        type="submit"
        variant={joined ? "secondary" : "primary"}
        loading={pending}
      >
        {joined ? "Leave leaderboard" : "Join leaderboard"}
      </Button>
      <p role="status">{message}</p>
    </form>
  );
}
