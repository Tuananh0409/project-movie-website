import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { LogOut, ChevronLeft, ChevronRight, Sparkles, Tv } from "lucide-react";
import clsx from "clsx";
import { sidebarNavItems } from "./adminNavConfig";

interface SidebarProps {
  onLogout: () => void;
  onToggle?: () => void;
  collapsed?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  onLogout,
  onToggle,
  collapsed = false,
}) => {
  const { pathname } = useLocation();

  const isDashboardActive =
    pathname === "/admin" || pathname === "/admin/dashboard";

  return (
    <aside
      className={clsx(
        "fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-slate-200 bg-white text-slate-700 shadow-xl transition-all duration-300 ease-in-out dark:border-slate-800/60 dark:bg-gradient-to-b dark:from-slate-950 dark:via-slate-950 dark:to-slate-900 dark:text-slate-200",
        collapsed ? "w-[72px]" : "w-64"
      )}
    >
      {/* Logo */}
      <div
        className={clsx(
          "flex h-16 shrink-0 items-center border-b border-slate-200 dark:border-slate-800/80",
          collapsed ? "justify-center px-2" : "justify-between px-4"
        )}
      >
        <div className={clsx("flex items-center gap-3", collapsed && "justify-center")}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/25">
            <Sparkles size={18} className="text-white" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                AnimeHub
              </p>
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-500">
                Admin Panel
              </p>
            </div>
          )}
        </div>
        {!collapsed && onToggle && (
          <button
            type="button"
            onClick={onToggle}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            title="Thu gọn"
            aria-label="Thu gọn sidebar"
          >
            <ChevronLeft size={18} />
          </button>
        )}
      </div>

      {collapsed && onToggle && (
        <button
          type="button"
          onClick={onToggle}
          className="mx-auto mt-2 rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          title="Mở rộng"
          aria-label="Mở rộng sidebar"
        >
          <ChevronRight size={18} />
        </button>
      )}

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {!collapsed && (
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Menu chính
          </p>
        )}
        {sidebarNavItems.map((item) => {
          const Icon = item.icon;
          const isDashboard = item.to === "/admin/dashboard";
          return (
            <NavLink
              key={item.to}
              to={isDashboard ? "/admin/dashboard" : item.to}
              end={item.end}
              title={collapsed ? item.label : undefined}
              className={({ isActive }) => {
                const active = isDashboard ? isDashboardActive : isActive;
                return clsx(
                  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  collapsed && "justify-center px-2",
                  active
                    ? "bg-indigo-50 text-indigo-700 shadow-sm ring-1 ring-inset ring-indigo-200 dark:bg-indigo-600/20 dark:text-indigo-300 dark:ring-indigo-500/30"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white"
                );
              }}
            >
              {({ isActive }) => {
                const active = isDashboard ? isDashboardActive : isActive;
                return (
                <>
                  <span
                    className={clsx(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                      active
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-100 text-slate-600 group-hover:bg-slate-200 group-hover:text-slate-900 dark:bg-slate-800/80 dark:text-slate-400 dark:group-hover:bg-slate-700 dark:group-hover:text-white"
                    )}
                  >
                    <Icon size={18} />
                  </span>
                  {!collapsed && <span className="truncate">{item.label}</span>}
                  {active && !collapsed && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-400" />
                  )}
                </>
              );
              }}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="space-y-1 border-t border-slate-200 p-3 dark:border-slate-800/80">
        <NavLink
          to="/"
          title={collapsed ? "Trang xem phim" : undefined}
          className={({ isActive }) =>
            clsx(
              "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
              collapsed && "justify-center px-2",
              isActive
                ? "bg-violet-600/20 text-violet-700 ring-1 ring-violet-500/30 dark:text-violet-200"
                : "text-violet-600 hover:bg-violet-500/10 dark:text-violet-300 dark:hover:bg-violet-500/15"
            )
          }
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/15">
            <Tv size={18} />
          </span>
          {!collapsed && <span>Trang xem phim</span>}
        </NavLink>
        <button
          type="button"
          onClick={onLogout}
          title={collapsed ? "Đăng xuất" : undefined}
          className={clsx(
            "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/10 hover:text-red-300",
            collapsed && "justify-center px-2"
          )}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-500/10">
            <LogOut size={18} />
          </span>
          {!collapsed && <span>Đăng xuất</span>}
        </button>
      </div>
    </aside>
  );
};
