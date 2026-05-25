import { SectionHeading } from "@/components/Section";
import { useAnimeMovies } from "../QueryHooks";
import { MovieSectionGrid } from "./MovieSectionGrid";

const AnimeSection = () => {
  const { data: movies, isLoading } = useAnimeMovies();

  return (
    <section>
      <SectionHeading
        title="Phim thịnh hành"
        size="large"
        showViewAll
        viewAllLink="/category/anime"
      />
      <MovieSectionGrid movies={movies} isLoading={isLoading} />
    </section>
  );
};

export default AnimeSection;
