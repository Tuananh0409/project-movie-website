import React from "react";
import clsx from "clsx";

interface TableProps {
  headers: string[];
  children: React.ReactNode;
  title?: string;
  className?: string;
}

export const Table: React.FC<TableProps> = ({ headers, children, title, className }) => (
  <div className={clsx("mb-6", className)}>
    {title && (
      <h3 className="mb-3 text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
    )}
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800/80 dark:bg-slate-900/50">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
          <thead className="bg-slate-50 dark:bg-slate-800/80">
            <tr>
              {headers.map((header, index) => (
                <th
                  key={index}
                  className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-slate-900/30">
            {children}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);
