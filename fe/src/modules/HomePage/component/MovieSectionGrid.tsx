import { VerticalCard } from "@/components/Card";
import { MoviePreview } from "../types";

const SKELETON_COUNT = 6;

interface MovieSectionGridProps {
  movies?: MoviePreview[];
  isLoading?: boolean;
  emptyMessage?: string;
}

export const MovieSectionGrid = ({
  movies,
  isLoading,
  emptyMessage = "Chưa có phim trong mục này.",
}: MovieSectionGridProps) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-3 sm:gap-3.5">
        {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
          <div
            key={i}
            className="animate-pulse overflow-hidden rounded-2xl bg-white/5 ring-1 ring-white/10"
          >
            <div className="aspect-[2/3] bg-white/10" />
            <div className="space-y-2 p-3">
              <div className="h-3 w-4/5 rounded bg-white/10" />
              <div className="h-3 w-1/2 rounded bg-white/10" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!movies?.length) {
    return (
      <p className="rounded-2xl border border-dashed border-white/15 bg-white/5 py-12 text-center text-sm text-slate-400">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-3 sm:gap-3.5">
      {movies.map((item) => (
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
  );
};
