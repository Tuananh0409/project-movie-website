import React from "react";
import clsx from "clsx";

export interface AdminTab {
  id: string;
  label: string;
  count?: number;
}

interface AdminTabGroupProps {
  tabs: AdminTab[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}

export const AdminTabGroup: React.FC<AdminTabGroupProps> = ({
  tabs,
  activeId,
  onChange,
  className,
}) => (
  <div
    className={clsx(
      "inline-flex flex-wrap gap-1 rounded-xl border border-slate-200/80 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900/80",
      className
    )}
  >
    {tabs.map((tab) => {
      const active = tab.id === activeId;
      return (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={clsx(
            "rounded-lg px-4 py-2 text-sm font-medium transition-all",
            active
              ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-800 dark:text-indigo-400"
              : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          )}
        >
          {tab.label}
          {tab.count !== undefined && (
            <span
              className={clsx(
                "ml-1.5 rounded-full px-1.5 py-0.5 text-xs",
                active
                  ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
                  : "bg-slate-200/80 text-slate-600 dark:bg-slate-700 dark:text-slate-400"
              )}
            >
              {tab.count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);
