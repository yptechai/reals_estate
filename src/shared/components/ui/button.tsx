import { cn } from "@/shared/utils/cn";

type ButtonVariant = "primary" | "secondary" | "accent" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-white hover:bg-primary-hover disabled:opacity-60",
  secondary:
    "bg-surface text-ink border border-line-strong hover:bg-muted disabled:opacity-60",
  accent:
    "bg-accent text-white hover:opacity-95 disabled:opacity-60",
  ghost:
    "bg-transparent text-ink-secondary hover:bg-muted disabled:opacity-60",
  danger:
    "bg-danger text-white hover:opacity-95 disabled:opacity-60",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-3 py-2 text-sm min-h-[40px]",
  md: "px-4 py-2.5 text-sm font-medium min-h-[44px]",
  lg: "px-6 py-3 text-base font-semibold min-h-[48px]",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    />
  );
}
