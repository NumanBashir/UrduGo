"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/icon";
import { cn } from "@/lib/cn";

const learnerNavigation: Array<{
  label: string;
  href: string;
  icon: IconName;
}> = [
  { label: "Learn", href: "/home", icon: "home" },
  { label: "Practice", href: "/practice", icon: "practice" },
  { label: "Stories", href: "/stories", icon: "stories" },
  { label: "Progress", href: "/progress", icon: "trophy" },
  { label: "Profile", href: "/profile", icon: "profile" },
];

function LearnerNavLink({
  item,
  compact = false,
}: {
  item: (typeof learnerNavigation)[number];
  compact?: boolean;
}) {
  const pathname = usePathname();
  const lesson =
    item.href === "/home" &&
    pathname.match(/^\/learn\/([^/]+)(?:\/(session|result|complete))?$/);
  const active =
    item.href === pathname ||
    (item.href === "/progress" && pathname.startsWith("/progress/")) ||
    (item.href === "/home" && pathname.startsWith("/learn/"));
  return (
    <Link
      href={
        lesson
          ? `/home?lesson=${lesson[1]}${lesson[2] === "complete" ? "&notice=lesson-complete" : ""}`
          : item.href
      }
      scroll={!lesson}
      aria-current={active ? "page" : undefined}
      className={cn(
        "rounded-control ease-standard min-h-touch flex items-center gap-3 font-semibold transition duration-[var(--motion-duration-fast)]",
        compact
          ? "min-w-0 flex-1 flex-col justify-center gap-1 px-0.5 py-2 text-[0.6875rem] sm:text-xs"
          : "px-4 py-3",
        active
          ? "bg-primary-soft text-primary"
          : "text-muted hover:bg-surface-subtle hover:text-foreground",
      )}
    >
      <Icon name={item.icon} size={compact ? 22 : 20} />
      <span>{item.label}</span>
    </Link>
  );
}

export function LearnerNavigation({ compact = false }: { compact?: boolean }) {
  return learnerNavigation.map((item) => (
    <LearnerNavLink key={item.href} item={item} compact={compact} />
  ));
}
