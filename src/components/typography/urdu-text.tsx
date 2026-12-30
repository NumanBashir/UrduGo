import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type UrduTextProps = HTMLAttributes<HTMLSpanElement> & {
  script?: "naskh" | "nastaliq";
};

export function UrduText({
  script = "naskh",
  className,
  children,
  ...props
}: UrduTextProps) {
  return (
    <span
      lang="ur"
      dir="rtl"
      data-urdu
      className={cn(
        "text-rtl",
        script === "nastaliq"
          ? "font-urdu-nastaliq leading-[2.15]"
          : "font-urdu-naskh leading-[1.8]",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

// Size the wrapper so UrduText can still scale relative to it for each learner.
export function UrduPrompt({ text }: { text: string }) {
  const singleLetter = /^\p{L}\p{M}*$/u.test(text.trim());
  return (
    <span
      className={cn(
        "rounded-card bg-primary-soft text-primary grid min-w-0 grid-cols-1 font-bold [overflow-wrap:anywhere]",
        singleLetter
          ? "place-items-center py-1 text-6xl sm:text-7xl"
          : "px-4 py-2 text-3xl sm:text-4xl",
      )}
    >
      <UrduText>{text}</UrduText>
    </span>
  );
}
