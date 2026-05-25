import { Link } from "react-router-dom";
import { useMemo } from "react";
import { getCategoryDropdownColumns, splitIntoColumns } from "./categoryDropdown.utils";
import { CategoryItem } from "@/modules/Category/types";

interface CategoryDropdownMenuProps {
  categories: CategoryItem[];
  isLoading?: boolean;
}

export function CategoryDropdownMenu({
  categories,
  isLoading = false,
}: CategoryDropdownMenuProps) {
  const columnCount = useMemo(
    () => getCategoryDropdownColumns(categories.length),
    [categories.length]
  );

  const columns = useMemo(
    () => splitIntoColumns(categories, columnCount),
    [categories, columnCount]
  );

  return (
    <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 absolute top-full left-1/2 -translate-x-1/2 mt-3 z-[1000]">
      <div className="relative bg-[rgb(10,10,60)]/95 backdrop-blur-xl border border-amber-500/30 rounded-xl shadow-2xl shadow-amber-600/20 overflow-hidden min-w-[200px] max-w-[min(90vw,720px)]">
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rotate-45 bg-[rgb(10,10,60)] border-l border-t border-amber-500/30" />

        <div className="px-4 py-3 border-b border-white/10 bg-white/[0.03]">
          <p className="text-[11px] uppercase tracking-[0.2em] text-amber-300 font-semibold m-0">
            Khám phá thể loại
          </p>
        </div>

        <div className="p-2 max-h-[320px] overflow-y-auto">
          {isLoading ? (
            <div className="px-4 py-6 text-center text-gray-200 text-sm">Đang tải...</div>
          ) : categories.length === 0 ? (
            <div className="px-4 py-6 text-center text-gray-200 text-sm">Chưa có thể loại</div>
          ) : (
            <div
              className="grid gap-0"
              style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(140px, 1fr))` }}
            >
              {columns.map((column, columnIndex) => (
                <div
                  key={`category-column-${columnIndex}`}
                  className={`flex flex-col ${columnIndex > 0 ? "border-l border-white/10" : ""}`}
                >
                  {column.map((category) => (
                    <Link
                      key={category.id}
                      to={`/category/${category.slug}`}
                      className="group/item flex items-center gap-2 px-4 py-2.5 text-sm text-gray-100 hover:text-white hover:bg-white/5 transition-colors rounded-lg mx-1"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500/40 group-hover/item:bg-amber-400 transition-colors shrink-0" />
                      <span className="truncate">{category.name}</span>
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategoryDropdownMenu;
