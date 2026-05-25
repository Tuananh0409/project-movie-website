import React from "react";
import { Film, Users, Eye, MessageSquare, TrendingUp, TrendingDown } from "lucide-react";
import clsx from "clsx";

interface OverviewCardProps {
  title: string;
  value: number | string;
  icon: "movie" | "user" | "view" | "comment";
  accent?: "indigo" | "blue" | "emerald" | "amber";
  trend?: number;
}

const accentStyles = {
  indigo: {
    icon: "bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400",
    bar: "bg-indigo-500",
  },
  blue: {
    icon: "bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400",
    bar: "bg-blue-500",
  },
  emerald: {
    icon: "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400",
    bar: "bg-emerald-500",
  },
  amber: {
    icon: "bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400",
    bar: "bg-amber-500",
  },
};

const OverviewCard: React.FC<OverviewCardProps> = ({
  title,
  value,
  icon,
  accent = "indigo",
  trend,
}) => {
  const iconMap = {
    movie: Film,
    user: Users,
    view: Eye,
    comment: MessageSquare,
  };

  const IconComponent = iconMap[icon];
  const styles = accentStyles[accent];

  const formatValue = (val: number | string) => {
    if (typeof val === "string") return val;
    if (val >= 1_000_000) return (val / 1_000_000).toFixed(1) + "M";
    if (val >= 1_000) return (val / 1_000).toFixed(1) + "K";
    return val.toLocaleString("vi-VN");
  };

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-slate-800/80 dark:bg-slate-900/80">
      <div className={clsx("absolute left-0 top-0 h-1 w-full", styles.bar)} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <h3 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {formatValue(value)}
          </h3>
          {trend !== undefined && (
            <p
              className={clsx(
                "mt-2 flex items-center gap-1 text-xs font-medium",
                trend > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500 dark:text-red-400"
              )}
            >
              {trend > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              {Math.abs(trend)}% so với tuần trước
            </p>
          )}
        </div>
        <div
          className={clsx(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
            styles.icon
          )}
        >
          <IconComponent size={24} />
        </div>
      </div>
    </div>
  );
};

export default OverviewCard;
