import React from "react";
import { Link } from "react-router-dom";
import { AuthFeatureList } from "./AuthFeatureList";

interface AuthPromoPanelProps {
  badge?: string;
  title: string;
  description: string;
  features: string[];
  ctaLabel: string;
  ctaTo: string;
}

export const AuthPromoPanel: React.FC<AuthPromoPanelProps> = ({
  badge = "AnimeHub",
  title,
  description,
  features,
  ctaLabel,
  ctaTo,
}) => (
  <div className="flex h-full flex-col justify-center rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-950/40 via-[#12122a] to-[rgb(3,3,43)] p-6 sm:p-8 lg:min-h-[520px] lg:p-10">
    <span className="mb-4 inline-flex w-fit rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-violet-300">
      {badge}
    </span>
    <h2 className="font-oswald text-2xl font-bold uppercase tracking-wide text-white sm:text-3xl lg:text-4xl">
      {title}
    </h2>
    <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
      {description}
    </p>

    <AuthFeatureList features={features} className="mt-8" />

    <Link
      to={ctaTo}
      className="mt-8 inline-flex w-full items-center justify-center rounded-xl border border-white/15 bg-white/5 py-3.5 text-sm font-bold uppercase tracking-wider text-white transition hover:border-violet-500/40 hover:bg-violet-600/20"
    >
      {ctaLabel}
    </Link>
  </div>
);

export default AuthPromoPanel;
