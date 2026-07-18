import { Icon } from "@/components/ui";
import type { Database } from "@/lib/supabase/database.types";

type ConfidenceLevel = Database["public"]["Enums"]["confidence_level"];

const confidenceOptions: ReadonlyArray<{
  value: ConfidenceLevel;
  title: string;
  description: string;
}> = [
  {
    value: "new",
    title: "I’m completely new to Urdu",
    description: "I want to begin with the alphabet, sounds, and first words.",
  },
  {
    value: "beginner",
    title: "I know a little Urdu",
    description:
      "I recognize some letters or words and want stronger foundations.",
  },
  {
    value: "intermediate",
    title: "I can use Urdu in simple conversations",
    description:
      "I understand everyday Urdu and want to improve reading, writing, or grammar.",
  },
  {
    value: "advanced",
    title: "I’m comfortable using Urdu",
    description:
      "I can read or speak confidently and want more challenging material.",
  },
];

export function ConfidenceQuestion() {
  return (
    <fieldset aria-describedby="confidence-help" className="grid gap-5">
      <legend className="text-title tracking-tight">
        How familiar are you with Urdu?
      </legend>
      <p id="confidence-help" className="text-body-lg text-muted -mt-3">
        Choose the answer that feels closest. You can change this later.
      </p>

      <div className="grid gap-3">
        {confidenceOptions.map((option) => (
          <label key={option.value} className="group relative cursor-pointer">
            <input
              type="radio"
              name="confidence-level"
              value={option.value}
              className="peer sr-only"
            />
            <span className="rounded-card border-border bg-surface ease-standard shadow-resting hover:border-primary hover:bg-primary-soft peer-checked:border-primary peer-checked:bg-primary-soft peer-checked:shadow-raised peer-focus-visible:ring-primary flex min-h-24 items-center gap-4 border-2 p-4 transition-[background-color,border-color,box-shadow,transform] duration-[var(--motion-duration-fast)] peer-checked:-translate-y-0.5 peer-focus-visible:ring-[3px] peer-focus-visible:ring-offset-2 sm:p-5">
              <span
                aria-hidden="true"
                className="border-border-strong bg-surface group-has-[:checked]:border-primary group-has-[:checked]:bg-primary flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-white"
              >
                <Icon
                  name="check"
                  size={16}
                  className="opacity-0 group-has-[:checked]:opacity-100"
                />
              </span>
              <span className="grid min-w-0 flex-1 gap-1">
                <span className="text-body-lg font-bold">{option.title}</span>
                <span className="text-body text-muted">
                  {option.description}
                </span>
              </span>
              <span className="text-label text-primary invisible hidden shrink-0 group-has-[:checked]:visible sm:block">
                Selected
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
