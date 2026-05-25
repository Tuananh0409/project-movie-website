import React from "react";
import { useLocation, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Moon, Sun, Bell, ChevronRight, Home, Tv } from "lucide-react";
import { RootState } from "@/modules/Auth/store/store";
import { adminPageTitles } from "@/components/Sidebar/adminNavConfig";
import { ThemModeEnum, useThemModeStore } from "@/modules/Layouts/hooks/useTheme";

interface AdminTopbarProps {
  collapsed: boolean;
}

export const AdminTopbar: React.FC<AdminTopbarProps> = ({ collapsed }) => {
  const { pathname } = useLocation();
  const { currentUser } = useSelector((state: RootState) => state.auth);
  const { themeMode, handleToggleMode } = useThemModeStore();

  const pageTitle =
    adminPageTitles[pathname] ??
    (pathname.startsWith("/admin/movie/")
      ? "Chi tiết phim"
      : "Bảng điều khiển");

  const isDark = themeMode === ThemModeEnum.dark;
  const displayName = currentUser?.username ?? currentUser?.email ?? "Admin";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <header
      className={`sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/80 px-6 backdrop-blur-md transition-[padding] duration-300 dark:border-slate-800/80 dark:bg-slate-950/80 ${
        collapsed ? "pl-6" : "pl-6"
      }`}
    >
      <div className="min-w-0 flex-1">
        <nav className="mb-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
          <Link
            to="/admin/dashboard"
            className="flex items-center gap-1 hover:text-indigo-600 dark:hover:text-indigo-400"
          >
            <Home size={14} />
            Admin
          </Link>
          <ChevronRight size={12} className="opacity-50" />
          <span className="truncate text-slate-700 dark:text-slate-300">{pageTitle}</span>
        </nav>
        <h1 className="truncate text-lg font-semibold text-slate-900 dark:text-white">
          {pageTitle}
        </h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-2.5 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-100 dark:border-violet-500/40 dark:bg-violet-500/15 dark:text-violet-200 dark:hover:bg-violet-500/25 sm:px-3"
          title="Xem phim, bình luận như người dùng"
        >
          <Tv size={18} className="shrink-0" />
          <span className="hidden sm:inline">Trang xem phim</span>
        </Link>

        <button
          type="button"
          className="relative rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          title="Thông báo"
          aria-label="Thông báo"
        >
          <Bell size={20} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-indigo-500 ring-2 ring-white dark:ring-slate-950" />
        </button>

        <button
          type="button"
          onClick={handleToggleMode}
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          title={isDark ? "Chế độ sáng" : "Chế độ tối"}
          aria-label="Đổi giao diện"
        >
          {isDark ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} />}
        </button>

        <div className="hidden h-8 w-px bg-slate-200 dark:bg-slate-700 sm:block" aria-hidden />

        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 py-1 pl-1 pr-3 dark:border-slate-700/80 dark:bg-slate-900/80">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-bold text-white shadow-sm">
            {currentUser?.avatar ? (
              <img
                src={currentUser.avatar}
                alt=""
                className="h-full w-full rounded-lg object-cover"
              />
            ) : (
              initial
            )}
          </div>
          <div className="hidden min-w-0 sm:block">
            <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
              {displayName}
            </p>
            <p className="truncate text-xs capitalize text-slate-500 dark:text-slate-400">
              {currentUser?.role ?? "admin"}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};
