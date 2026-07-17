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
