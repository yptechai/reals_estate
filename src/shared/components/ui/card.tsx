import { cn } from "@/shared/utils/cn";

export function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-line bg-surface p-5 shadow-xs",
        className
      )}
    >
      {children}
    </div>
  );
}
