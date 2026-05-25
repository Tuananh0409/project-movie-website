import React from "react";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import clsx from "clsx";

interface SiteLogoProps {
  className?: string;
  compact?: boolean;
}

export const SiteLogo: React.FC<SiteLogoProps> = ({
  className,
  compact = false,
}) => (
  <Link
    to="/"
    className={clsx(
      "group flex shrink-0 items-center gap-2 text-white transition hover:opacity-90",
      className
    )}
  >
    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-violet-600 shadow-lg shadow-violet-900/30 transition group-hover:brightness-110 sm:h-10 sm:w-10">
      <Sparkles size={compact ? 16 : 18} className="text-white" />
    </span>
    {!compact && (
      <span className="font-oswald text-lg font-bold uppercase tracking-wide sm:text-xl">
        Anime<span className="text-amber-400">Hub</span>
      </span>
    )}
  </Link>
);

export default SiteLogo;
