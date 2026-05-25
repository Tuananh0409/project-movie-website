import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Home, Sparkles } from "lucide-react";

interface AuthLayoutProps {
  primary: React.ReactNode;
  secondary: React.ReactNode;
  secondaryFirstOnMobile?: boolean;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  primary,
  secondary,
  secondaryFirstOnMobile = false,
}) => (
  <div className="relative min-h-screen w-full overflow-hidden bg-[rgb(3,3,43)]">
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <div className="absolute -left-32 top-0 h-72 w-72 rounded-full bg-violet-600/15 blur-3xl" />
      <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-red-600/10 blur-3xl" />
      <div className="absolute left-1/2 top-1/3 h-48 w-48 -translate-x-1/2 rounded-full bg-indigo-500/5 blur-3xl" />
    </div>

    <div className="relative z-10 flex min-h-screen flex-col">
      <header className="flex items-center justify-between px-4 py-4 sm:px-8">
        <Link
          to="/"
          className="flex items-center gap-2 text-white transition hover:text-violet-300"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-violet-600 shadow-lg shadow-violet-900/30">
            <Sparkles size={18} className="text-white" />
          </span>
          <span className="font-oswald text-lg font-bold uppercase tracking-wide">
            AnimeHub
          </span>
        </Link>
        <Link
          to="/"
          className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 ring-1 ring-white/10 transition hover:bg-white/5 hover:text-white"
        >
          <Home size={14} />
          Trang chủ
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pb-10 pt-2 sm:px-6">
        <div className="w-full max-w-6xl">
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">
            <div
              className={
                secondaryFirstOnMobile ? "order-2 lg:order-1" : "order-1"
              }
            >
              {primary}
            </div>
            <div
              className={
                secondaryFirstOnMobile ? "order-1 lg:order-2" : "order-2"
              }
            >
              {secondary}
            </div>
          </div>
        </div>
      </main>

      <footer className="px-4 pb-6 text-center text-xs text-slate-600">
        <Link
          to="/"
          className="inline-flex items-center gap-1 hover:text-slate-400"
        >
          Xem anime ngay
          <ChevronRight size={12} />
        </Link>
      </footer>
    </div>
  </div>
);

export default AuthLayout;
