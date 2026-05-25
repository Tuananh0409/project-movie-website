import React from "react";
import clsx from "clsx";
import { Inbox } from "lucide-react";

interface AdminEmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  className?: string;
}

export const AdminEmptyState: React.FC<AdminEmptyStateProps> = ({
  title,
  description,
  icon,
  className,
}) => (
  <div
    className={clsx(
      "flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 py-16 dark:border-slate-700 dark:bg-slate-900/30",
      className
    )}
  >
    <div className="mb-4 text-slate-400">{icon ?? <Inbox size={48} strokeWidth={1.5} />}</div>
    <p className="text-base font-medium text-slate-700 dark:text-slate-300">{title}</p>
    {description && (
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
    )}
  </div>
);
