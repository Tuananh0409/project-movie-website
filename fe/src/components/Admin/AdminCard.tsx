import React from "react";
import clsx from "clsx";

interface AdminCardProps {
  children: React.ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
}

const paddingMap = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

export const AdminCard: React.FC<AdminCardProps> = ({
  children,
  className,
  padding = "md",
}) => (
  <div
    className={clsx(
      "rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800/80 dark:bg-slate-900/80",
      paddingMap[padding],
      className
    )}
  >
    {children}
  </div>
);
