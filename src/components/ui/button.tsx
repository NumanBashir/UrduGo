import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "border-primary bg-primary text-white shadow-resting hover:border-primary-hover hover:bg-primary-hover",
  secondary:
    "border-border-strong bg-surface text-foreground hover:border-primary hover:bg-primary-soft",
  ghost: "border-transparent bg-transparent text-primary hover:bg-primary-soft",
  danger: "border-danger bg-danger text-white hover:brightness-90",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-touch px-4 py-2 text-label",
  md: "min-h-12 px-5 py-3 text-body font-semibold",
  lg: "min-h-14 px-6 py-3.5 text-body-lg font-semibold",
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "rounded-control ease-standard inline-flex items-center justify-center gap-2 border text-center transition-[background-color,border-color,color,box-shadow,transform] duration-[var(--motion-duration-fast)] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55",
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent"
        />
      ) : null}
      {children}
    </button>
  );
}
