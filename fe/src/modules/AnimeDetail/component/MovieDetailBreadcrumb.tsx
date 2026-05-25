import { ChevronRight } from "lucide-react";
import { FaHome } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useParams } from "react-router-dom";
import { useMovieDetailSlug } from "../QueryHooks";

const MovieDetailBreadcrumb = () => {
  const { slug } = useParams();
  const { data, isLoading } = useMovieDetailSlug(slug || "");

  const title = data?.title || (isLoading ? "Đang tải..." : slug?.replace(/-/g, " "));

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
      <span className="line-clamp-1 font-medium text-white">{title}</span>
    </nav>
  );
};

export default MovieDetailBreadcrumb;
