import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { Home, RefreshCw, Sparkles } from "lucide-react";
import clsx from "clsx";

export interface ErrorAction {
  label: string;
  to?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary";
  icon?: React.ReactNode;
}

export interface ErrorPageLayoutProps {
  /** Mã HTTP hiển thị lớn: 404, 500, 403… */
  code: number | string;
  title: string;
  description: string;
  /** Tiêu đề tab trình duyệt */
  documentTitle?: string;
  actions?: ErrorAction[];
  className?: string;
}

export const ErrorPageLayout: React.FC<ErrorPageLayoutProps> = ({
  code,
  title,
  description,
  documentTitle,
  actions = [],
  className,
}) => {
  useEffect(() => {
    document.title = documentTitle ?? `Lỗi ${code} — AnimeHub`;
  }, [code, documentTitle]);

  const defaultActions: ErrorAction[] =
    actions.length > 0
      ? actions
      : [
          { label: "Về trang chủ", to: "/", variant: "primary", icon: <Home size={18} /> },
          {
            label: "Tải lại trang",
            onClick: () => window.location.reload(),
            variant: "secondary",
            icon: <RefreshCw size={18} />,
          },
        ];

  return (
    <div
      className={clsx(
        "relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[rgb(3,3,43)] px-4 py-10",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -left-24 top-1/4 h-64 w-64 rounded-full bg-violet-600/15 blur-3xl" />
        <div className="absolute -right-20 bottom-1/4 h-56 w-56 rounded-full bg-red-600/10 blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-lg text-center">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-white transition hover:text-violet-300"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-violet-600 shadow-lg shadow-violet-900/30">
            <Sparkles size={20} className="text-white" />
          </span>
          <span className="font-oswald text-xl font-bold uppercase tracking-wide">
            Anime<span className="text-amber-400">Hub</span>
          </span>
        </Link>

        <div className="rounded-2xl border border-white/10 bg-[#12122a]/95 p-8 shadow-xl shadow-black/30 backdrop-blur-sm sm:p-10">
          <p
            className="font-oswald text-7xl font-bold leading-none tracking-tight sm:text-8xl"
            aria-hidden
          >
            <span className="bg-gradient-to-r from-red-500 via-violet-400 to-violet-600 bg-clip-text text-transparent">
              {code}
            </span>
          </p>

          <h1 className="mt-4 font-oswald text-xl font-bold uppercase tracking-wide text-white sm:text-2xl">
            {title}
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-slate-400">
            {description}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            {defaultActions.map((action) => {
              const btnClass = clsx(
                "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold uppercase tracking-wider transition active:scale-[0.99]",
                action.variant === "secondary"
                  ? "border border-white/15 bg-white/5 text-white hover:border-violet-500/40 hover:bg-white/10"
                  : "bg-gradient-to-r from-red-600 to-violet-600 text-white shadow-lg shadow-violet-900/25 hover:brightness-110"
              );

              if (action.to) {
                return (
                  <Link key={action.label} to={action.to} className={btnClass}>
                    {action.icon}
                    {action.label}
                  </Link>
                );
              }

              return (
                <button
                  key={action.label}
                  type="button"
                  onClick={action.onClick}
                  className={btnClass}
                >
                  {action.icon}
                  {action.label}
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-6 text-xs text-slate-600">
          © {new Date().getFullYear()} AnimeHub
        </p>
      </div>
    </div>
  );
};

export default ErrorPageLayout;
