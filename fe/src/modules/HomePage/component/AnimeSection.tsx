import { SectionHeading } from "@/components/Section";
import { useTrendingMovies } from "../QueryHooks";
import { MovieSectionGrid } from "./MovieSectionGrid";

const AnimeSection = () => {
  const { data: movies, isLoading } = useTrendingMovies();

  return (
    <section>
      <SectionHeading
        title="Phim thịnh hành"
        size="large"
        showViewAll
        viewAllLink="/category/trending"
      />
      <MovieSectionGrid movies={movies} isLoading={isLoading} />
    </section>
  );
};

export default AnimeSection;
