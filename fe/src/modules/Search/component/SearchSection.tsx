import { useSearchParams } from "react-router-dom";
import { VerticalCard } from "@/components/Card";
import { SectionHeading } from "@/components/Section";
import { MoviePreview } from "../types";
import Pagination from "./Pagination";
import { useMoviesBySearch } from "../QueryHooks";

const SearchSection = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get("page") || "1", 10);
  const keyword = searchParams.get("q")?.trim() || "";

  const searchQuery = useMoviesBySearch(keyword, page);
  const { data, isLoading, error } = searchQuery;

  if (!keyword) {
    return (
      <section className="rounded-xl border border-dashed border-white/15 bg-white/5 py-16 text-center">
        <p className="text-base text-slate-300">Nhập từ khóa ở thanh tìm kiếm để bắt đầu</p>
        <p className="mt-1 text-sm text-slate-500">VD: One Piece, Naruto...</p>
      </section>
    );
  }

  if (isLoading) {
    return (
      <section className="space-y-4">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-white/10" />
        <div className="grid grid-cols-3 gap-3 sm:gap-3.5">
          {Array.from({ length: 9 }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse overflow-hidden rounded-lg bg-white/5 ring-1 ring-white/10"
            >
              <div className="aspect-[2/3] bg-white/10" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <p className="rounded-xl border border-dashed border-red-500/30 bg-red-500/10 py-8 text-center text-sm text-red-300">
        Lỗi khi tìm kiếm. Vui lòng thử lại sau.
      </p>
    );
  }

  const movies: MoviePreview[] = data?.data || [];
  const totalPages = data?.pagination?.totalPages || 1;

  return (
    <section className="space-y-5">
      <SectionHeading title={`Kết quả: "${keyword}"`} size="large" />

      {movies.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/15 bg-white/5 py-12 text-center text-sm text-slate-400">
          Không tìm thấy phim phù hợp. Thử từ khóa khác.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3 sm:gap-3.5">
            {movies.map((item: MoviePreview) => (
              <VerticalCard
                key={item.id}
                slug={item.slug}
                title={item.title}
                views={item.viewsCount}
                thumbnail={item.img_url}
                episode={item.episodesCount}
                comments={item.commentsCount}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="border-t border-white/10 pt-4">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={(newPage) => {
                  setSearchParams({ q: keyword, page: newPage.toString() });
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default SearchSection;
