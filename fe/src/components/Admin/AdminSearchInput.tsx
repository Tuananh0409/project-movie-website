import React from "react";
import { Search } from "lucide-react";
import clsx from "clsx";

interface AdminSearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  wrapperClassName?: string;
}

export const AdminSearchInput: React.FC<AdminSearchInputProps> = ({
  className,
  wrapperClassName,
  ...props
}) => (
  <div className={clsx("relative", wrapperClassName)}>
    <Search
      size={18}
      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
    />
    <input
      className={clsx(
        "w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-400",
        className
      )}
      {...props}
    />
  </div>
);
