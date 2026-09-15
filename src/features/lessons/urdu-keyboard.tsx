"use client";

import { Button } from "@/components/ui";

export const urduKeys = Array.from(
  "اآبپتٹثجچحخدڈذرڑزژسشصضطظعغفقکگلمنںوؤہھءئیےَُِّْ۰۱۲۳۴۵۶۷۸۹،۔؟",
);

export function UrduKeyboard({
  keys = urduKeys,
  onInsert,
  onBackspace,
}: {
  keys?: string[];
  onInsert: (text: string) => void;
  onBackspace: () => void;
}) {
  return (
    <fieldset className="grid gap-3">
      <legend className="text-label">Urdu keyboard</legend>
      <div dir="rtl" className="flex flex-wrap gap-2">
        {keys.map((key, index) => (
          <Button
            key={`${key}-${index}`}
            type="button"
            variant="secondary"
            size="sm"
            aria-label={`Insert ${key}`}
            onClick={() => onInsert(key)}
          >
            {key}
          </Button>
        ))}
      </div>
      <div className="flex gap-2">
        <Button type="button" variant="ghost" onClick={() => onInsert(" ")}>
          Space
        </Button>
        <Button type="button" variant="ghost" onClick={onBackspace}>
          Backspace
        </Button>
      </div>
    </fieldset>
  );
}
