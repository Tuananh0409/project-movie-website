import { useParams, useSearchParams } from "react-router-dom";
import { VerticalCard } from "@/components/Card";
import { SectionHeading } from "@/components/Section";
import {
  useCategories,
  useCategoryMoviesSlug,
  usePopularMovies,
  useRecentlyAddedMovies,
  useTrendingMovies,
} from "../QueryHooks";
import { MoviePreview } from "../types";
import Pagination from "./Pagination";

const specialTitleMap: Record<string, string> = {
  anime: "Phim thịnh hành",
  "china-3d": "Phim phổ biến",
  "add-recently": "Phim mới thêm",
  trending: "Phim thịnh hành",
  popular: "Phim phổ biến",
};

const ADD_RECENTLY_SLUG = "add-recently";
const TRENDING_SLUG = "trending";
const POPULAR_SLUG = "popular";

const CategorySection = () => {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get("page") || "1", 10);
  const { data: categories = [] } = useCategories();

  const recentlyAddedQuery = useRecentlyAddedMovies(page);
  const trendingQuery = useTrendingMovies(page);
  const popularQuery = usePopularMovies(page);
  const categoryQuery = useCategoryMoviesSlug(slug || "", page);

  const queryResult =
    slug === ADD_RECENTLY_SLUG
      ? recentlyAddedQuery
      : slug === TRENDING_SLUG
        ? trendingQuery
        : slug === POPULAR_SLUG
          ? popularQuery
          : categoryQuery;

  const { data, isLoading, error } = queryResult;

  const categoryFromDb = categories.find((category) => category.slug === slug);
  const title =
    specialTitleMap[slug || ""] || categoryFromDb?.name || "Thể loại";

  if (isLoading) {
    return (
      <section className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-white/10" />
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
        Không tải được danh sách phim. Vui lòng thử lại sau.
      </p>
    );
  }

  const movies: MoviePreview[] = data?.data || [];
  const totalPages = data?.pagination?.totalPages || 1;

  return (
    <section className="space-y-5">
      <SectionHeading title={title} size="large" />

      {movies.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/15 bg-white/5 py-12 text-center text-sm text-slate-400">
          Chưa có phim trong mục này.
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
                  setSearchParams({ page: newPage.toString() });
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

export default CategorySection;
