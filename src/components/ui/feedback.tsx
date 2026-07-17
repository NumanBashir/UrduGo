import type { HTMLAttributes } from "react";

import { Icon, type IconName } from "@/components/ui/icon";
import { cn } from "@/lib/cn";

type FeedbackTone = "success" | "info" | "warning" | "danger";

type FeedbackProps = HTMLAttributes<HTMLDivElement> & {
  tone: FeedbackTone;
  title: string;
};

const toneClasses: Record<FeedbackTone, string> = {
  success: "border-success/30 bg-success-soft text-success",
  info: "border-info/30 bg-info-soft text-info",
  warning: "border-warning/30 bg-warning-soft text-warning",
  danger: "border-danger/30 bg-danger-soft text-danger",
};

const toneIcons: Record<FeedbackTone, IconName> = {
  success: "check",
  info: "info",
  warning: "warning",
  danger: "warning",
};

export function Feedback({
  tone,
  title,
  className,
  children,
  ...props
}: FeedbackProps) {
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn(
        "rounded-control flex items-start gap-3 border p-4",
        toneClasses[tone],
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-current"
      >
        <Icon name={toneIcons[tone]} size={16} />
      </span>
      <div className="grid gap-1">
        <p className="font-semibold">{title}</p>
        {children ? (
          <div className="text-body text-foreground">{children}</div>
        ) : null}
      </div>
    </div>
  );
}
