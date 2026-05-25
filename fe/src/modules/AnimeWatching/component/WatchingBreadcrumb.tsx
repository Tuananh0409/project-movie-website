import { ChevronRight } from "lucide-react";
import { FaHome } from "react-icons/fa";
import { Link, useParams } from "react-router-dom";
import { useMovieDetailSlug } from "@/modules/AnimeDetail/QueryHooks";

const WatchingBreadcrumb = () => {
  const { slug } = useParams();
  const { data, isLoading } = useMovieDetailSlug(slug || "");

  const title =
    data?.title ||
    (isLoading ? "Đang tải..." : slug?.replace(/-/g, " "));

  return (
    <nav
      className="flex flex-wrap items-center gap-1.5 text-sm text-slate-300 sm:text-base"
      aria-label="Breadcrumb"
    >
      <Link
        to="/"
        className="flex items-center gap-1.5 text-white transition hover:text-violet-300"
      >
        <FaHome color="#ef4444" className="shrink-0" size={14} />
        <span>Trang chủ</span>
      </Link>
      <ChevronRight size={16} className="shrink-0 text-slate-500" />
      <Link
        to={`/movie-detail/${slug}`}
        className="line-clamp-1 max-w-[40vw] text-white transition hover:text-violet-300 sm:max-w-none"
      >
        {title}
      </Link>
      <ChevronRight size={16} className="shrink-0 text-slate-500" />
      <span className="font-medium text-violet-300">Đang xem</span>
    </nav>
  );
};

export default WatchingBreadcrumb;
