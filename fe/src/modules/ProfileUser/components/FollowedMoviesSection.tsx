import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import clsx from "clsx";
import {
  Bookmark,
  ExternalLink,
  Heart,
  HeartOff,
  Loader2,
  Play,
  RefreshCw,
} from "lucide-react";
import followAPI, { type FollowedMovie } from "@/services/followAPI";
import { CONFIG } from "@/configs";

interface FollowedMoviesSectionProps {
  userId: number;
}

export const FollowedMoviesSection: React.FC<FollowedMoviesSectionProps> = ({
  userId,
}) => {
  const [movies, setMovies] = useState<FollowedMovie[]>([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState<number | null>(null);

  const fetchFollows = useCallback(async () => {
    if (!userId) return;
    try {
      setLoading(true);
      const list = await followAPI.getFollowedMovies(userId);
      setMovies(list);
    } catch {
      toast.error("Không tải được danh sách phim đã theo dõi");
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchFollows();
  }, [fetchFollows]);

  const handleUnfollow = async (movie: FollowedMovie) => {
    if (
      !window.confirm(
        `Bỏ theo dõi "${movie.title}"?\nBạn sẽ không nhận thông báo tập mới cho phim này.`
      )
    ) {
      return;
    }
    try {
      setActingId(movie.movie_id);
      await followAPI.toggleFollow(userId, movie.movie_id);
      setMovies((prev) => prev.filter((m) => m.movie_id !== movie.movie_id));
      toast.success("Đã bỏ theo dõi");
    } catch {
      toast.error("Không thể bỏ theo dõi");
    } finally {
      setActingId(null);
    }
  };

  return (
    <section className="mt-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-oswald text-lg font-bold uppercase tracking-wide text-white">
          <Bookmark size={20} className="text-red-400" />
          Phim đã theo dõi
          {!loading && (
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold normal-case tracking-normal text-slate-300">
              {movies.length}
            </span>
          )}
        </h2>
        <button
          type="button"
          onClick={fetchFollows}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-xs font-semibold text-white ring-1 ring-white/15 transition hover:bg-violet-600/15 disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Làm mới
        </button>
      </div>

      <div className="rounded-2xl bg-[#12122a] p-4 ring-1 ring-white/10 sm:p-5">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-slate-400">
            <Loader2 size={22} className="animate-spin" />
            Đang tải...
          </div>
        ) : movies.length === 0 ? (
          <div className="py-10 text-center">
            <Heart
              size={40}
              className="mx-auto mb-3 text-slate-600"
              strokeWidth={1.5}
            />
            <p className="font-medium text-white">Chưa theo dõi phim nào</p>
            <p className="mt-2 text-sm text-slate-400">
              Vào trang chi tiết phim và bấm THEO DÕI để nhận thông báo khi có tập
              mới.
            </p>
            <Link
              to="/"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-violet-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white"
            >
              Khám phá phim
            </Link>
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {movies.map((movie) => (
              <FollowedMovieRow
                key={movie.movie_id}
                movie={movie}
                unfollowing={actingId === movie.movie_id}
                onUnfollow={() => handleUnfollow(movie)}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

function FollowedMovieRow({
  movie,
  unfollowing,
  onUnfollow,
}: {
  movie: FollowedMovie;
  unfollowing: boolean;
  onUnfollow: () => void;
}) {
  const [imgError, setImgError] = useState(false);
  const poster = movie.img_url
    ? `${CONFIG.BACKEND_URL}${movie.img_url}`
    : "";

  return (
    <li className="flex gap-3 rounded-xl bg-white/5 p-3 ring-1 ring-white/10 transition hover:ring-violet-500/30">
      <Link
        to={`/movie-detail/${movie.slug}`}
        className="relative h-24 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-800 sm:h-28 sm:w-[4.5rem]"
      >
        {poster && !imgError ? (
          <img
            src={poster}
            alt=""
            className="h-full w-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-600">
            <Play size={20} />
          </div>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
        <div>
          <Link
            to={`/movie-detail/${movie.slug}`}
            className="line-clamp-2 text-sm font-bold text-white transition hover:text-violet-300"
          >
            {movie.title}
          </Link>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {movie.status && (
              <span className="rounded-full bg-red-600/20 px-2 py-0.5 text-[10px] font-medium text-red-300 ring-1 ring-red-500/30">
                {movie.status}
              </span>
            )}
            {movie.type && (
              <span className="rounded-full bg-violet-600/20 px-2 py-0.5 text-[10px] font-medium text-violet-300 ring-1 ring-violet-500/30">
                {movie.type}
              </span>
            )}
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Theo dõi từ{" "}
            {new Date(movie.followed_at).toLocaleDateString("vi-VN")}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to={`/movie-watching/${movie.slug}`}
            className="inline-flex items-center gap-1 rounded-lg bg-violet-600/25 px-2.5 py-1.5 text-[11px] font-semibold text-violet-200 ring-1 ring-violet-500/30 transition hover:bg-violet-600/40"
          >
            <Play size={12} />
            Xem
          </Link>
          <Link
            to={`/movie-detail/${movie.slug}`}
            className="inline-flex items-center gap-1 rounded-lg bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 ring-1 ring-white/10 transition hover:bg-white/10"
          >
            <ExternalLink size={12} />
            Chi tiết
          </Link>
          <button
            type="button"
            disabled={unfollowing}
            onClick={onUnfollow}
            className={clsx(
              "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ring-1 transition disabled:opacity-50",
              "bg-red-600/15 text-red-300 ring-red-500/30 hover:bg-red-600/25"
            )}
          >
            {unfollowing ? (
              <Loader2 size={12} className="animate-spin" />
            ) : (
              <HeartOff size={12} />
            )}
            Bỏ theo dõi
          </button>
        </div>
      </div>
    </li>
  );
}

export default FollowedMoviesSection;
