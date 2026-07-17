import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  elevated?: boolean;
};

export function Card({
  className,
  elevated = false,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-card border-border bg-surface border p-5 sm:p-6",
        elevated ? "shadow-raised" : "shadow-resting",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
