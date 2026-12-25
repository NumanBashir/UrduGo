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
  { label: "Practice", href: "/home#practice", icon: "practice" },
  { label: "Stories", href: "/stories", icon: "stories" },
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
  const active =
    item.href === pathname ||
    (item.href === "/home" && pathname.startsWith("/learn/"));
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "rounded-control ease-standard min-h-touch flex items-center gap-3 font-semibold transition duration-[var(--motion-duration-fast)]",
        compact
          ? "flex-1 flex-col justify-center gap-1 px-2 py-2 text-xs"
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
