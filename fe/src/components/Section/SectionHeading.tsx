import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import clsx from "clsx";

type SectionHeadingProps = {
  title: string;
  subtitle?: string;
  size?: "small" | "medium" | "large";
  showViewAll?: boolean;
  showOrderBy?: boolean;
  viewAllLink?: string;
  filters?: string[];
  activeFilter?: string;
  onFilterChange?: (filter: string) => void;
  /** Tiêu đề và filter cùng một dòng */
  filtersSameRow?: boolean;
};

const sizeClasses = {
  small: "text-sm sm:text-base",
  medium: "text-lg sm:text-xl",
  large: "text-lg sm:text-xl",
};

const FilterPills = ({
  filters,
  activeFilter,
  onFilterChange,
  compact,
}: {
  filters: string[];
  activeFilter?: string;
  onFilterChange?: (filter: string) => void;
  compact?: boolean;
}) => (
  <div
    className={clsx(
      "flex shrink-0 bg-white/5 ring-1 ring-white/10",
      compact ? "rounded-lg p-0.5" : "rounded-xl p-1"
    )}
  >
    {filters.map((filter) => (
      <button
        key={filter}
        type="button"
        onClick={() => onFilterChange?.(filter)}
        className={clsx(
          "whitespace-nowrap font-semibold transition",
          compact ? "rounded-md px-2 py-1 text-[10px]" : "rounded-lg px-3 py-1.5 text-xs",
          activeFilter === filter
            ? "bg-violet-600 text-white shadow-md"
            : "text-slate-400 hover:text-white"
        )}
      >
        {filter}
      </button>
    ))}
  </div>
);

const SectionHeading = ({
  title,
  subtitle,
  size = "medium",
  showViewAll = false,
  showOrderBy = false,
  viewAllLink,
  filters,
  activeFilter,
  onFilterChange,
  filtersSameRow = false,
}: SectionHeadingProps) => (
  <div className="mb-4 w-full sm:mb-5">
    {filtersSameRow && filters && filters.length > 0 ? (
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="h-6 w-0.5 shrink-0 rounded-full bg-gradient-to-b from-red-500 via-violet-500 to-fuchsia-500" />
          <h2
            className={clsx(
              "truncate font-oswald font-bold uppercase tracking-wide text-white",
              sizeClasses[size]
            )}
          >
            {title}
          </h2>
        </div>
        <FilterPills
          filters={filters}
          activeFilter={activeFilter}
          onFilterChange={onFilterChange}
          compact
        />
      </div>
    ) : (
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3">
            <span className="h-8 w-1 shrink-0 rounded-full bg-gradient-to-b from-red-500 via-violet-500 to-fuchsia-500 shadow-sm shadow-violet-500/40" />
            <div>
              <h2
                className={clsx(
                  "font-oswald font-bold uppercase tracking-wide text-white",
                  sizeClasses[size]
                )}
              >
                {title}
              </h2>
              {subtitle && (
                <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">{subtitle}</p>
              )}
            </div>
          </div>
        </div>

        {filters && filters.length > 0 ? (
          <FilterPills
            filters={filters}
            activeFilter={activeFilter}
            onFilterChange={onFilterChange}
          />
        ) : showViewAll ? (
          <Link
            to={viewAllLink || "#"}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300 ring-1 ring-white/10 transition hover:bg-violet-600/20 hover:text-white hover:ring-violet-400/40"
          >
            Xem tất cả
            <ArrowRight size={14} />
          </Link>
        ) : showOrderBy ? (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Sắp xếp:</span>
            <select className="rounded-lg border-0 bg-white/10 px-3 py-1.5 text-xs text-white ring-1 ring-white/15 focus:outline-none focus:ring-2 focus:ring-violet-500">
              <option value="">A-Z</option>
              <option value="">Z-A</option>
              <option value="">Mới nhất</option>
              <option value="">Cũ nhất</option>
            </select>
          </div>
        ) : null}
      </div>
    )}

    {subtitle && filtersSameRow && (
      <p className="mt-1.5 text-xs text-slate-400">{subtitle}</p>
    )}

    {showOrderBy && (
      <div className="mt-4 h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent" />
    )}
  </div>
);

export default SectionHeading;
