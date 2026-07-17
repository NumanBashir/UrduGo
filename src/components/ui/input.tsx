"use client";

import { useId, type InputHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
};

export function Input({
  id,
  label,
  hint,
  error,
  className,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className="grid gap-2">
      <label htmlFor={inputId} className="text-label text-foreground">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId ?? hintId}
        className={cn(
          "rounded-control border-border-strong bg-surface text-foreground placeholder:text-muted min-h-12 w-full border px-4 py-3 transition duration-[var(--motion-duration-fast)] disabled:cursor-not-allowed disabled:opacity-55",
          error && "border-danger",
          className,
        )}
        {...props}
      />
      {error ? (
        <p
          id={errorId}
          className="text-label text-danger flex items-start gap-2"
        >
          <span aria-hidden="true">●</span>
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-caption text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
