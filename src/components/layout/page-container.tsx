import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type PageContainerProps = HTMLAttributes<HTMLDivElement>;

export function PageContainer({
  className,
  children,
  ...props
}: PageContainerProps) {
  return (
    <div
      className={cn(
        "bg-background text-foreground mx-auto min-h-svh w-full max-w-[90rem] overflow-hidden sm:my-4 sm:min-h-[calc(100svh-2rem)] sm:rounded-[2rem] sm:border sm:border-white/10 sm:shadow-[var(--shadow-overlay)]",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
