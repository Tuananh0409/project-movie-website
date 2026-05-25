import { Crown, Link2 } from "lucide-react";

interface VideoLinksProps {
  standardUrl: string;
  vipUrl: string | null;
  isVip: boolean;
  activeType: "standard" | "vip";
  onSelectStandard: () => void;
  onSelectVip: () => void;
}

const VideoLinks = ({
  standardUrl,
  vipUrl,
  isVip,
  activeType,
  onSelectStandard,
  onSelectVip,
}: VideoLinksProps) => {
  const baseBtn =
    "inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold uppercase tracking-wider ring-1 transition sm:px-6 sm:py-3 sm:text-base";

  return (
    <div className="flex flex-wrap justify-center gap-3">
      <button
        type="button"
        onClick={onSelectStandard}
        disabled={!standardUrl}
        className={`${baseBtn} ${
          activeType === "standard"
            ? "bg-gradient-to-r from-red-600 to-violet-600 text-white ring-violet-400/40 shadow-lg shadow-violet-900/25"
            : "bg-white/5 text-slate-300 ring-white/15 hover:bg-white/10 hover:text-white"
        } disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <Link2 size={18} />
        Link thường
      </button>

      <button
        type="button"
        onClick={onSelectVip}
        disabled={!vipUrl}
        className={`${baseBtn} ${
          activeType === "vip"
            ? "bg-gradient-to-r from-amber-500 to-amber-700 text-white ring-amber-400/40 shadow-lg shadow-amber-900/25"
            : isVip
              ? "bg-amber-600/15 text-amber-200 ring-amber-500/30 hover:bg-amber-600/25"
              : "bg-white/5 text-slate-400 ring-white/15 hover:bg-white/10"
        } disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <Crown size={18} />
        Link VIP
      </button>
    </div>
  );
};

export default VideoLinks;
