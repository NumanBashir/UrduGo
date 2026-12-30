import { Button } from "@/components/ui";
import type { ReactNode } from "react";
export const field =
  "rounded-control bg-surface border-border-strong min-h-touch min-w-0 w-full border px-3 font-normal";
export function Filters({
  days,
  children,
}: {
  days: number;
  children?: ReactNode;
}) {
  return (
    <form method="get" className="flex flex-wrap items-end gap-3">
      <label className="grid gap-1 font-semibold">
        Period
        <select className={field} name="days" defaultValue={days}>
          {[7, 28, 84].map((d) => (
            <option key={d} value={d}>
              Last {d} days
            </option>
          ))}
          {children && <option value="0">All time</option>}
        </select>
      </label>
      {children}
      <Button type="submit">Apply filters</Button>
    </form>
  );
}
