import React, { useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import clsx from "clsx";
import { LogIn, LogOut, Search, User, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { RootState } from "@/modules/Auth/store/store";
import { logout } from "@/modules/Auth/store/authSlice";
import { CategoryItem } from "@/modules/Category/types";
import { SITE_NAV_LINKS } from "./siteNavConfig";
import { SiteLogo } from "./SiteLogo";

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
  onSearchClick: () => void;
  isAuthenticated: boolean;
  categories: CategoryItem[];
  categoriesLoading: boolean;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  open,
  onClose,
  onSearchClick,
  isAuthenticated,
  categories,
  categoriesLoading,
}) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentUser } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (open) {
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }
    return () => document.body.classList.remove("overflow-hidden");
  }, [open]);

  if (!open) return null;

  return (
  <>
      <button
        type="button"
        className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm lg:hidden"
        aria-label="Đóng menu"
        onClick={onClose}
      />
      <aside
        className="fixed inset-y-0 right-0 z-[70] flex w-full max-w-sm flex-col border-l border-white/10 bg-[rgb(3,3,43)] shadow-2xl lg:hidden"
        aria-modal
        role="dialog"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
          <SiteLogo compact />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Đóng"
          >
            <X size={22} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-4">
          <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Menu
          </p>
          <ul className="space-y-1">
            {SITE_NAV_LINKS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    clsx(
                      "block rounded-xl px-4 py-3 text-sm font-medium transition",
                      isActive
                        ? "bg-violet-600/20 text-white ring-1 ring-violet-500/30"
                        : "text-slate-300 hover:bg-white/5 hover:text-white"
                    )
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <p className="mb-2 mt-6 px-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Thể loại
          </p>
          <div className="max-h-48 overflow-y-auto rounded-xl border border-white/10 bg-[#12122a] p-2">
            {categoriesLoading ? (
              <p className="px-3 py-4 text-center text-sm text-slate-500">
                Đang tải...
              </p>
            ) : categories.length === 0 ? (
              <p className="px-3 py-4 text-center text-sm text-slate-500">
                Chưa có thể loại
              </p>
            ) : (
              <ul className="space-y-0.5">
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      to={`/category/${cat.slug}`}
                      onClick={onClose}
                      className="block truncate rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </nav>

        <div className="space-y-2 border-t border-white/10 p-4">
          <button
            type="button"
            onClick={() => {
              onSearchClick();
              onClose();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-3 text-sm font-semibold text-white transition hover:border-violet-500/40"
          >
            <Search size={18} />
            Tìm kiếm
          </button>
          {isAuthenticated && currentUser ? (
            <>
              <Link
                to="/profile"
                onClick={onClose}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-3 text-sm font-semibold text-white"
              >
                <User size={18} />
                Hồ sơ — {currentUser.username}
              </Link>
              <button
                type="button"
                onClick={() => {
                  dispatch(logout());
                  onClose();
                  navigate("/login");
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 py-3 text-sm font-semibold text-red-400"
              >
                <LogOut size={18} />
                Đăng xuất
              </button>
            </>
          ) : (
            <Link
              to="/login"
              onClick={onClose}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-violet-600 py-3 text-sm font-bold uppercase tracking-wider text-white"
            >
              <LogIn size={18} />
              Đăng nhập
            </Link>
          )}
        </div>
      </aside>
    </>
  );
};

export default MobileNav;
