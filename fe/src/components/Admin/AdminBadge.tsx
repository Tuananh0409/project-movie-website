import React from "react";
import clsx from "clsx";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info" | "purple";

interface AdminBadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const variants: Record<BadgeVariant, string> = {
  default:
    "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  success:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-400",
  warning:
    "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-400",
  danger:
    "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-400",
  info:
    "bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-400",
  purple:
    "bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-400",
};

export const AdminBadge: React.FC<AdminBadgeProps> = ({
  children,
  variant = "default",
  className,
}) => (
  <span
    className={clsx(
      "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
      variants[variant],
      className
    )}
  >
    {children}
  </span>
);
