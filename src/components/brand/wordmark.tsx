import Image from "next/image";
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
      <Image
        src="/brand/urdugo.png"
        alt=""
        width={44}
        height={44}
        className="size-10 shrink-0 sm:size-11"
      />
      <span className="text-xl">UrduGo</span>
      <UrduText className="text-primary text-lg">اردو</UrduText>
    </Link>
  );
}
