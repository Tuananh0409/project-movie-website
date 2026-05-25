import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ChevronDown,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Receipt,
  User,
} from "lucide-react";
import clsx from "clsx";
import { RootState } from "@/modules/Auth/store/store";
import { logout } from "@/modules/Auth/store/authSlice";
import { getMediaUrl } from "@/helpers/media";

export const UserMenu: React.FC = () => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentUser } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  if (!currentUser) return null;

  const initial = (currentUser.username || currentUser.email || "U")
    .charAt(0)
    .toUpperCase();
  const avatarUrl = currentUser.avatar
    ? getMediaUrl(currentUser.avatar)
    : null;

  const handleLogout = () => {
    dispatch(logout());
    setOpen(false);
    navigate("/login");
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 py-1.5 pl-1.5 pr-2.5 text-sm text-white transition hover:border-violet-500/40 hover:bg-white/10 sm:pr-3"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold">
          {avatarUrl ? (
            <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            initial
          )}
        </span>
        <span className="hidden max-w-[100px] truncate font-medium sm:inline md:max-w-[140px]">
          {currentUser.username}
        </span>
        <ChevronDown
          size={16}
          className={clsx("text-slate-400 transition", open && "rotate-180")}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-[100] mt-2 w-56 overflow-hidden rounded-xl border border-white/10 bg-[#12122a] py-1 shadow-xl shadow-black/40"
        >
          <div className="border-b border-white/10 px-4 py-3">
            <p className="truncate text-sm font-semibold text-white">
              {currentUser.username}
            </p>
            <p className="truncate text-xs text-slate-500">{currentUser.email}</p>
            {currentUser.isVip && (
              <span className="mt-1.5 inline-block rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-300">
                VIP
              </span>
            )}
          </div>
          <Link
            to="/profile"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
          >
            <User size={16} className="text-violet-400" />
            Hồ sơ
          </Link>
          <Link
            to="/payment-history"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
          >
            <Receipt size={16} className="text-violet-400" />
            Lịch sử thanh toán
          </Link>
          {currentUser.role === "admin" && (
            <Link
              to="/admin/dashboard"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              <LayoutDashboard size={16} className="text-indigo-400" />
              Quản trị
            </Link>
          )}
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 border-t border-white/10 px-4 py-2.5 text-sm text-red-400 transition hover:bg-red-500/10"
          >
            <LogOut size={16} />
            Đăng xuất
          </button>
        </div>
      )}
    </div>
  );
};

export default UserMenu;
