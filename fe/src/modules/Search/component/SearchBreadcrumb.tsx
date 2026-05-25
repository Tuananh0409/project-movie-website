import { ChevronRight } from "lucide-react";
import { FaHome } from "react-icons/fa";
import { Link, useSearchParams } from "react-router-dom";

const SearchBreadcrum = () => {
  const [searchParams] = useSearchParams();
  const keyword = searchParams.get("q")?.trim();

  return (
    <nav className="flex flex-wrap items-center gap-1 text-xs text-slate-300" aria-label="Breadcrumb">
      <Link to="/" className="flex items-center gap-1.5 text-white transition hover:text-violet-300">
        <FaHome color="#ef4444" className="shrink-0" size={12} />
        <span>Trang chủ</span>
      </Link>
      <ChevronRight size={13} className="shrink-0 text-slate-500" />
      <span className="text-slate-400">Tìm kiếm</span>
      {keyword && (
        <>
          <ChevronRight size={13} className="shrink-0 text-slate-500" />
          <span className="font-medium text-white line-clamp-1">&quot;{keyword}&quot;</span>
        </>
      )}
    </nav>
  );
};

export default SearchBreadcrum;
