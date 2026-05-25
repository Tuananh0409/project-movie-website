import React from "react";
import clsx from "clsx";
import { LucideIcon } from "lucide-react";

interface AdminStatCardProps {
  label: string;
  value: number | string;
  icon?: LucideIcon;
  accent?: "blue" | "red" | "green" | "indigo" | "amber";
}

const accentStyles = {
  blue: "border-l-blue-500 bg-blue-50/50 dark:bg-blue-500/10",
  red: "border-l-red-500 bg-red-50/50 dark:bg-red-500/10",
  green: "border-l-emerald-500 bg-emerald-50/50 dark:bg-emerald-500/10",
  indigo: "border-l-indigo-500 bg-indigo-50/50 dark:bg-indigo-500/10",
  amber: "border-l-amber-500 bg-amber-50/50 dark:bg-amber-500/10",
};

const iconStyles = {
  blue: "text-blue-600 dark:text-blue-400",
  red: "text-red-600 dark:text-red-400",
  green: "text-emerald-600 dark:text-emerald-400",
  indigo: "text-indigo-600 dark:text-indigo-400",
  amber: "text-amber-600 dark:text-amber-400",
};

export const AdminStatCard: React.FC<AdminStatCardProps> = ({
  label,
  value,
  icon: Icon,
  accent = "indigo",
}) => (
  <div
    className={clsx(
      "rounded-2xl border border-slate-200/80 border-l-4 p-5 shadow-sm dark:border-slate-800/80",
      accentStyles[accent]
    )}
  >
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
        <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{value}</p>
      </div>
      {Icon && (
        <div
          className={clsx(
            "flex h-10 w-10 items-center justify-center rounded-xl bg-white/80 dark:bg-slate-900/50",
            iconStyles[accent]
          )}
        >
          <Icon size={20} />
        </div>
      )}
    </div>
  </div>
);
