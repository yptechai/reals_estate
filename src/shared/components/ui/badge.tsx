import { cn } from "@/shared/utils/cn";

type BadgeTone = "neutral" | "verified" | "demo" | "warn" | "danger" | "primary";

const toneClasses: Record<BadgeTone, string> = {
  neutral: "bg-muted text-ink-secondary border-line",
  verified: "bg-accent-soft text-accent border-accent/25",
  demo: "bg-warn-soft text-warn border-warn/30",
  warn: "bg-warn-soft text-warn border-warn/30",
  danger: "bg-danger-soft text-danger border-danger/30",
  primary: "bg-primary/10 text-primary border-primary/20",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide",
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
