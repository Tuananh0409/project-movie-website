import { MiniVerticalCard } from "@/components/Card";
import { SectionHeading } from "@/components/Section";
import { useNewCommentMovies } from "../QueryHooks";
import { MoviePreview } from "../types";

const NewCommentSection = () => {
  const { data: movies, isLoading } = useNewCommentMovies();

  return (
    <section className="mb-6">
      <SectionHeading title="Bình luận mới" size="small" />
      {isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-xl bg-white/5 ring-1 ring-white/10"
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {movies?.map((movie: MoviePreview) => (
            <MiniVerticalCard
              key={movie.id}
              slug={movie.slug}
              title={movie.title}
              views={movie.viewsCount}
              thumbnail={movie.img_url}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default NewCommentSection;
