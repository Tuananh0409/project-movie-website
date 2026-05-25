import React from "react";
import clsx from "clsx";

interface AdminLoadingProps {
  message?: string;
  className?: string;
}

export const AdminLoading: React.FC<AdminLoadingProps> = ({
  message = "Đang tải...",
  className,
}) => (
  <div className={clsx("flex flex-col items-center justify-center py-16", className)}>
    <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600 dark:border-slate-700 dark:border-t-indigo-400" />
    <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{message}</p>
  </div>
);
