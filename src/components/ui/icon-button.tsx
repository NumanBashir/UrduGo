import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
};

export function IconButton({
  label,
  className,
  children,
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "rounded-control border-border bg-surface text-foreground hover:border-primary hover:bg-primary-soft ease-standard size-touch inline-flex shrink-0 items-center justify-center border transition duration-[var(--motion-duration-fast)] disabled:cursor-not-allowed disabled:opacity-55",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
