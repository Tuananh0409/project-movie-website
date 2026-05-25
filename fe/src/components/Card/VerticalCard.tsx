import { Eye, MessageCircle, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { formatCompactNumber, getMediaUrl } from "@/helpers/media";

export interface VerticalCardProps {
  slug: string;
  thumbnail: string;
  episode?: number;
  comments?: number;
  views?: number;
  title: string;
}

const POSTER_FALLBACK =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='300'%3E%3Crect fill='%231a1a2e' width='200' height='300'/%3E%3Ctext x='50%25' y='50%25' font-size='11' fill='%2364748b' text-anchor='middle' dy='.3em'%3EKhông có ảnh%3C/text%3E%3C/svg%3E";

const VerticalCard = ({
  slug,
  thumbnail,
  episode,
  comments,
  views,
  title,
}: VerticalCardProps) => {
  const [imageError, setImageError] = useState(false);
  const imageSrc = getMediaUrl(thumbnail);
  const episodeCount = Number(episode ?? 0) || 0;

  return (
    <Link
      to={`/movie-detail/${slug}`}
      className="group block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-lg"
    >
      <article className="relative overflow-hidden rounded-lg bg-[#12122a] ring-1 ring-white/10 transition duration-300 group-hover:-translate-y-0.5 group-hover:ring-violet-400/40">
        {/* Poster — không phủ gradient, ảnh hiển thị rõ */}
        <div className="relative aspect-[2/3] overflow-hidden bg-slate-900">
          <img
            src={imageError || !imageSrc ? POSTER_FALLBACK : imageSrc}
            onError={() => setImageError(true)}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />

          <div
            className={`absolute left-0 top-0 z-10 flex items-center gap-1 rounded-br-lg rounded-tl-lg py-1 pl-2 pr-2.5 shadow-lg shadow-black/40 ring-1 ring-inset ${
              episodeCount > 0
                ? "bg-gradient-to-br from-red-500 to-red-700 ring-red-300/30"
                : "bg-slate-700/90 ring-slate-500/30"
            }`}
            aria-label={`${episodeCount} tập`}
          >
            <span className="text-sm font-bold leading-none tabular-nums text-white">
              {episodeCount}
            </span>
            <span
              className={`text-[10px] font-semibold ${episodeCount > 0 ? "text-red-100" : "text-slate-300"}`}
            >
              tập
            </span>
          </div>

          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/25 group-hover:opacity-100">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-white/20 backdrop-blur-md">
              <Play size={18} className="ml-0.5 fill-white" />
            </span>
          </div>
        </div>

        {/* Tiêu đề + stats — nằm dưới ảnh, không che poster */}
        <div className="space-y-1.5 p-2.5 sm:p-3">
          <h3
            title={title}
            className="line-clamp-1 overflow-hidden text-ellipsis text-xs font-bold leading-snug text-white group-hover:text-violet-200 sm:text-sm"
          >
            {title}
          </h3>
          {(views != null || comments != null) && (
            <div className="flex flex-wrap items-center gap-1.5">
              {views != null && (
                <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 sm:text-xs">
                  <Eye size={12} className="text-violet-400" />
                  {formatCompactNumber(views)}
                </span>
              )}
              {comments != null && (
                <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 sm:text-xs">
                  <MessageCircle size={12} className="text-sky-400" />
                  {formatCompactNumber(comments)}
                </span>
              )}
            </div>
          )}
        </div>
      </article>
    </Link>
  );
};

export default VerticalCard;


