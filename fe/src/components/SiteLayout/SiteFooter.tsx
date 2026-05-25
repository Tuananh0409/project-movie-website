import React from "react";
import { Link } from "react-router-dom";
import { ChevronUp, Facebook, Mail, Twitter, Youtube } from "lucide-react";
import { SiteLogo } from "./SiteLogo";
import { SITE_FOOTER_LINKS } from "./siteNavConfig";

const SOCIAL_PLACEHOLDERS = [
  { label: "Facebook", icon: Facebook },
  { label: "YouTube", icon: Youtube },
  { label: "Twitter", icon: Twitter },
] as const;

export const SiteFooter: React.FC = () => {
  const scrollTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="relative mt-auto border-t border-white/10 bg-[rgb(3,3,43)]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -bottom-20 left-0 h-40 w-40 rounded-full bg-violet-600/10 blur-3xl" />
        <div className="absolute -bottom-10 right-0 h-32 w-32 rounded-full bg-red-600/8 blur-3xl" />
      </div>

      <button
        type="button"
        onClick={scrollTop}
        className="absolute -top-5 left-1/2 z-10 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-violet-600 text-white shadow-lg shadow-violet-900/40 transition hover:brightness-110 sm:-top-6 sm:h-11 sm:w-11"
        aria-label="Cuộn lên đầu trang"
      >
        <ChevronUp size={20} strokeWidth={2.5} />
      </button>

      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-12 sm:px-6 sm:pb-10 sm:pt-14 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4">
            <SiteLogo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Xem anime online chất lượng cao — cập nhật nhanh, giao diện mượt,
              nâng cấp VIP để trải nghiệm premium.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {SOCIAL_PLACEHOLDERS.map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  type="button"
                  title={label}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-400 transition hover:border-violet-500/40 hover:text-white"
                  aria-label={label}
                >
                  <Icon size={18} />
                </button>
              ))}
            </div>
          </div>

          {/* Khám phá */}
          <div className="sm:col-span-1 lg:col-span-2 lg:col-start-6">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-500">
              Khám phá
            </h3>
            <ul className="space-y-2.5">
              {SITE_FOOTER_LINKS.explore.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-slate-400 transition hover:text-violet-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Tài khoản */}
          <div className="sm:col-span-1 lg:col-span-2">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-500">
              Tài khoản
            </h3>
            <ul className="space-y-2.5">
              {SITE_FOOTER_LINKS.account.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-slate-400 transition hover:text-violet-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Liên hệ */}
          <div className="sm:col-span-2 lg:col-span-3">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-500">
              Liên hệ
            </h3>
            <p className="flex items-start gap-2 text-sm text-slate-400">
              <Mail size={16} className="mt-0.5 shrink-0 text-violet-400" />
              <span>
                Hỗ trợ:{" "}
                <a
                  href="mailto:support@animehub.vn"
                  className="text-slate-300 transition hover:text-white"
                >
                  support@animehub.vn
                </a>
              </span>
            </p>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              AnimeHub — dự án intern. Nội dung chỉ phục vụ mục đích học tập và
              demo.
            </p>
          </div>
        </div>

        <div className="mt-10 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

        <div className="mt-6 flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-slate-500 sm:text-sm">
            © {new Date().getFullYear()} AnimeHub. Bảo lưu mọi quyền.
          </p>
          <div className="flex flex-wrap justify-center gap-4 sm:justify-end">
            {SITE_FOOTER_LINKS.legal.map((link) => (
              <a
                key={link.label}
                href={link.to}
                className="text-xs text-slate-500 transition hover:text-slate-300 sm:text-sm"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default SiteFooter;
