import Link from "next/link";

import { UrduText } from "@/components/typography/urdu-text";
import { cn } from "@/lib/cn";

export function Wordmark({
  className,
  href = "/",
}: {
  className?: string;
  href?: "/" | "/home";
}) {
  return (
    <Link
      href={href}
      aria-label="UrduGo home"
      className={cn(
        "rounded-control min-h-touch inline-flex items-center gap-2 font-bold tracking-tight",
        className,
      )}
    >
      <span className="bg-primary flex size-9 items-center justify-center rounded-xl text-lg text-white shadow-sm">
        U
      </span>
      <span className="text-xl">UrduGo</span>
      <UrduText className="text-primary text-lg">اردو</UrduText>
    </Link>
  );
}
