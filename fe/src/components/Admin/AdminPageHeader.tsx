import React from "react";
import clsx from "clsx";

interface AdminPageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export const AdminPageHeader: React.FC<AdminPageHeaderProps> = ({
  title,
  description,
  action,
  className,
}) => (
  <div
    className={clsx(
      "flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between",
      className
    )}
  >
    <div className="min-w-0">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
        {title}
      </h1>
      {description && (
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{description}</p>
      )}
    </div>
    {action ? <div className="shrink-0">{action}</div> : null}
  </div>
);
