import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import clsx from "clsx";
import { ChevronDown, LogIn, Menu, Search } from "lucide-react";
import { RootState } from "@/modules/Auth/store/store";
import { useCategories } from "@/modules/Category/QueryHooks";
import { CategoryDropdownMenu } from "@/components/CategoryDropdown";
import { SiteLogo } from "./SiteLogo";
import { UserMenu } from "./UserMenu";
import { NotificationBell } from "./NotificationBell";
import { MobileNav } from "./MobileNav";
import { SITE_NAV_LINKS } from "./siteNavConfig";

export interface SiteHeaderProps {
  onSearchClick: () => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({ onSearchClick }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { data: categories = [], isLoading: isCategoriesLoading } =
    useCategories();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    clsx(
      "rounded-lg px-3 py-2 text-sm font-medium transition",
      isActive
        ? "text-white bg-white/10"
        : "text-slate-300 hover:text-white hover:bg-white/5"
    );

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[rgb(3,3,43)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:h-16 sm:gap-4 sm:px-6 lg:px-8">
          <SiteLogo />

          {/* Desktop navigation */}
          <nav
            className="hidden flex-1 items-center justify-center lg:flex"
            aria-label="Chính"
          >
            <ul className="flex items-center gap-1">
              {SITE_NAV_LINKS.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} end={item.end} className={navLinkClass}>
                    {item.label}
                  </NavLink>
                </li>
              ))}
              <li className="relative group">
                <button
                  type="button"
                  className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
                  aria-haspopup="true"
                >
                  Thể loại
                  <ChevronDown
                    size={16}
                    className="transition group-hover:rotate-180"
                  />
                </button>
                <CategoryDropdownMenu
                  categories={categories}
                  isLoading={isCategoriesLoading}
                />
              </li>
            </ul>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={onSearchClick}
              className="rounded-xl p-2.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
              aria-label="Tìm kiếm"
            >
              <Search size={20} />
            </button>

            {isAuthenticated && <NotificationBell />}

            <div className="hidden sm:block">
              {isAuthenticated ? (
                <UserMenu />
              ) : (
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-violet-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:brightness-110 sm:text-sm"
                >
                  <LogIn size={16} />
                  <span className="hidden md:inline">Đăng nhập</span>
                </Link>
              )}
            </div>

            <button
              type="button"
              className="rounded-xl p-2.5 text-slate-300 transition hover:bg-white/10 hover:text-white lg:hidden"
              aria-label="Mở menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      <MobileNav
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onSearchClick={onSearchClick}
        isAuthenticated={isAuthenticated}
        categories={categories}
        categoriesLoading={isCategoriesLoading}
      />
    </>
  );
};

export default SiteHeader;
