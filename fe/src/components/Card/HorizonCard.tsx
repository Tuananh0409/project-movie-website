import { Eye, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { formatCompactNumber, getMediaUrl } from "@/helpers/media";

export interface HorizonCardProps {
  thumbnail: string;
  episode: number;
  views: number;
  title: string;
  slug: string;
}

const POSTER_FALLBACK =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='240'%3E%3Crect fill='%231a1a2e' width='400' height='240'/%3E%3Ctext x='50%25' y='50%25' font-size='14' fill='%2364748b' text-anchor='middle' dy='.3em'%3EKhông có ảnh%3C/text%3E%3C/svg%3E";

const HorizonCard = ({
  thumbnail,
  episode,
  views,
  title,
  slug,
}: HorizonCardProps) => {
  const [imageError, setImageError] = useState(false);
  const imageSrc = getMediaUrl(thumbnail);
  const episodeCount = Number(episode ?? 0) || 0;

  return (
    <Link
      to={`/movie-detail/${slug}`}
      className="group block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-xl"
    >
      <article className="relative overflow-hidden rounded-xl bg-[#12122a] ring-1 ring-white/10 transition duration-300 hover:-translate-y-0.5 hover:ring-violet-400/40 hover:shadow-xl hover:shadow-violet-500/15">
        <div className="relative h-[180px] w-full overflow-hidden bg-slate-900 lg:h-[195px] xl:h-[210px]">
          <img
            src={imageError || !imageSrc ? POSTER_FALLBACK : imageSrc}
            onError={() => setImageError(true)}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[rgb(3,3,43)]/95 via-[rgb(3,3,43)]/35 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[rgb(3,3,43)]/90 via-transparent to-transparent" />

          <div className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/30 bg-white/15 backdrop-blur-md shadow-xl">
              <Play size={30} className="ml-0.5 fill-white text-white" />
            </span>
          </div>

          <span
            className={`absolute left-3 top-3 rounded-lg px-3 py-1.5 text-xs font-bold text-white shadow-md ${
              episodeCount > 0 ? "bg-red-600" : "bg-slate-700/90"
            }`}
          >
            {episodeCount} tập
          </span>
          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-lg bg-black/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
            <Eye size={15} className="text-violet-300" />
            {formatCompactNumber(views)}
          </span>

          <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
            <h3 className="line-clamp-2 text-base font-bold leading-snug text-white transition group-hover:text-violet-200">
              {title}
            </h3>
          </div>
        </div>
      </article>
    </Link>
  );
};

export default HorizonCard;
