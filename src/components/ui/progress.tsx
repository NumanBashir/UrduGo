import { cn } from "@/lib/cn";

type ProgressProps = {
  value: number;
  max?: number;
  label: string;
  showValue?: boolean;
  className?: string;
};

export function Progress({
  value,
  max = 100,
  label,
  showValue = true,
  className,
}: ProgressProps) {
  const safeMax = Math.max(max, 1);
  const safeValue = Math.min(Math.max(value, 0), safeMax);
  const percentage = Math.round((safeValue / safeMax) * 100);

  return (
    <div className={cn("grid gap-2", className)}>
      <div className="text-label flex items-center justify-between gap-4">
        <span>{label}</span>
        {showValue ? <span className="text-muted">{percentage}%</span> : null}
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={safeValue}
        className="bg-surface-subtle h-3 overflow-hidden rounded-full"
      >
        <div
          className="bg-primary ease-standard h-full rounded-full transition-[width] duration-[var(--motion-duration-slow)]"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
