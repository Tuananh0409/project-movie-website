import { useEffect, useState } from "react";
import {
  Eye,
  Heart,
  MessageCircle,
  Play,
  Star,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { StarRating } from "@/components/StarRating";
import { rateMovie } from "../services/AnimeDetaild.services";
import { RootState } from "@/modules/Auth/store/store";
import { formatCompactNumber, getMediaUrl } from "@/helpers/media";

export interface MovieDetailData {
  id: number;
  title: string;
  original_title?: string;
  description: string;
  img_url: string;
  type?: string;
  studio?: string;
  release_date?: string;
  status?: string;
  genres?: string[];
  duration?: string;
  rating?: number;
  quality?: string;
  totalViews?: number;
  totalComments?: number;
  userRating?: number;
  slug?: string;
}

interface AnimeDetailsProps {
  movie: MovieDetailData | null;
  isFollowed?: boolean;
  onFollowChange?: () => void;
  slug?: string;
}

const POSTER_FALLBACK =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='300'%3E%3Crect fill='%2312122a' width='200' height='300'/%3E%3Ctext x='50%25' y='50%25' font-size='11' fill='%2364748b' text-anchor='middle' dy='.3em'%3EKhông có ảnh%3C/text%3E%3C/svg%3E";

const InfoRow = ({ label, value }: { label: string; value?: string }) => (
  <div>
    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 sm:text-sm">
      {label}
    </p>
    <p className="mt-1 text-base font-medium text-white sm:text-lg">{value || "—"}</p>
  </div>
);

const AnimeDetails = ({
  movie,
  isFollowed = false,
  onFollowChange,
  slug = "",
}: AnimeDetailsProps) => {
  const [userRating, setUserRating] = useState(movie?.userRating || 0);
  const [isRatingLoading, setIsRatingLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [expandedDesc, setExpandedDesc] = useState(false);

  useEffect(() => {
    setUserRating(movie?.userRating || 0);
  }, [movie?.userRating]);

  const tokenRaw = useSelector((state: RootState) => state.auth.accessToken);
  const token = tokenRaw ? tokenRaw.replace(/^"|"$/g, "") : null;
  const navigate = useNavigate();

  const handleRatingChange = async (rating: number) => {
    if (!token) {
      navigate("/login");
      return toast.error("Vui lòng đăng nhập để đánh giá");
    }
    if (!movie) return;

    setIsRatingLoading(true);
    try {
      await rateMovie(movie.id, rating);
      setUserRating(rating);
      toast.success("Đánh giá phim thành công!");
    } catch {
      toast.error("Lỗi khi đánh giá phim");
    } finally {
      setIsRatingLoading(false);
    }
  };

  const handleFollowClick = () => {
    if (!token) {
      navigate("/login");
      return toast.error("Vui lòng đăng nhập để theo dõi");
    }
    onFollowChange?.();
  };

  if (!movie) return null;

  const posterSrc = getMediaUrl(movie.img_url);
  const descLong = (movie.description?.length ?? 0) > 220;

  return (
    <section className="overflow-hidden rounded-2xl bg-[#12122a] ring-1 ring-white/10">
      <div className="grid grid-cols-1 gap-8 p-5 sm:p-6 md:grid-cols-[minmax(0,280px)_1fr] lg:grid-cols-[minmax(0,320px)_1fr] lg:gap-10 lg:p-8 xl:grid-cols-[minmax(0,360px)_1fr]">
        {/* Poster */}
        <div className="mx-auto w-full max-w-[320px] shrink-0 sm:mx-0 md:max-w-none xl:max-w-[360px]">
          <div className="relative overflow-hidden rounded-xl ring-1 ring-white/10">
            <img
              src={imageError || !posterSrc ? POSTER_FALLBACK : posterSrc}
              onError={() => setImageError(true)}
              alt={movie.title}
              className="aspect-[2/3] w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0a1a]/80 via-transparent to-transparent" />

            <div className="absolute bottom-0 left-0 right-0 flex gap-2.5 p-3 sm:p-4">
              <span className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-black/50 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm sm:text-sm">
                <Eye size={16} className="text-violet-300" />
                {formatCompactNumber(movie.totalViews)}
              </span>
              <span className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-black/50 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm sm:text-sm">
                <MessageCircle size={16} className="text-sky-300" />
                {formatCompactNumber(movie.totalComments)}
              </span>
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="min-w-0 space-y-6 lg:space-y-7">
          <div>
            <h1 className="font-oswald text-3xl font-bold uppercase tracking-wide text-white sm:text-4xl lg:text-[2.75rem] lg:leading-tight">
              {movie.title}
            </h1>
            {movie.original_title && (
              <p className="mt-2 text-base text-slate-400 sm:text-lg">{movie.original_title}</p>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate(`/movie-watching/${slug}`)}
              className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-red-600 to-violet-600 px-6 py-3 text-sm font-bold uppercase tracking-wider text-white shadow-lg shadow-violet-900/30 transition hover:from-red-500 hover:to-violet-500 sm:px-8 sm:py-3.5 sm:text-base"
            >
              <Play size={20} className="fill-white" />
              Xem ngay
            </button>
            <button
              type="button"
              onClick={handleFollowClick}
              className={`inline-flex items-center gap-2.5 rounded-xl px-6 py-3 text-sm font-bold uppercase tracking-wider ring-1 transition sm:px-8 sm:py-3.5 sm:text-base ${
                isFollowed
                  ? "bg-violet-600/30 text-violet-200 ring-violet-400/40"
                  : "bg-white/5 text-white ring-white/15 hover:bg-white/10 hover:ring-violet-400/30"
              }`}
            >
              <Heart
                size={20}
                className={isFollowed ? "fill-current text-red-400" : ""}
              />
              {isFollowed ? "Đang theo dõi" : "Theo dõi"}
            </button>
          </div>

          {/* Rating */}
          <div className="rounded-xl bg-white/5 p-5 ring-1 ring-white/10 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-5">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:text-sm">
                  Đánh giá của bạn
                </p>
                <StarRating
                  movieId={movie.id}
                  initialRating={userRating}
                  onRatingChange={handleRatingChange}
                  disabled={isRatingLoading}
                />
              </div>
              {movie.rating != null && movie.rating > 0 && (
                <div className="flex items-center gap-3 rounded-xl bg-gradient-to-br from-amber-500/20 to-red-600/20 px-5 py-3 ring-1 ring-amber-500/30 sm:px-6">
                  <Star size={28} className="fill-amber-400 text-amber-400" />
                  <div>
                    <p className="text-xs uppercase text-slate-400 sm:text-sm">Điểm TB</p>
                    <p className="text-2xl font-bold tabular-nums text-amber-300 sm:text-3xl">
                      {movie.rating.toFixed(1)}
                      <span className="text-base font-normal text-slate-400 sm:text-lg">/10</span>
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          {movie.description && (
            <div>
              <p
                className={`text-base leading-relaxed text-slate-300 sm:text-lg ${
                  !expandedDesc && descLong ? "line-clamp-5" : ""
                }`}
              >
                {movie.description}
              </p>
              {descLong && (
                <button
                  type="button"
                  onClick={() => setExpandedDesc((v) => !v)}
                  className="mt-2 text-sm font-semibold text-violet-400 hover:text-violet-300"
                >
                  {expandedDesc ? "Thu gọn" : "Xem thêm"}
                </button>
              )}
            </div>
          )}

          {/* Meta grid */}
          <div className="rounded-xl bg-white/5 p-5 ring-1 ring-white/10 sm:p-6">
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:gap-y-5">
              <InfoRow label="Loại" value={movie.type} />
              <InfoRow label="Studio" value={movie.studio} />
              <InfoRow label="Ngày phát hành" value={movie.release_date} />
              <InfoRow label="Trạng thái" value={movie.status} />
              <InfoRow label="Thời lượng" value={movie.duration} />
              <InfoRow label="Chất lượng" value={movie.quality} />
            </div>

            {movie.genres && movie.genres.length > 0 && (
              <div className="mt-5 border-t border-white/10 pt-5 sm:mt-6 sm:pt-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 sm:text-sm">
                  Thể loại
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {movie.genres.map((genre) => (
                    <span
                      key={genre}
                      className="rounded-full bg-violet-600/20 px-3 py-1 text-xs font-medium text-violet-200 ring-1 ring-violet-500/30 sm:text-sm"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AnimeDetails;







