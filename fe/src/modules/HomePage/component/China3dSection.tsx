import { SectionHeading } from "@/components/Section";
import { usePopularMovies } from "../QueryHooks";
import { MovieSectionGrid } from "./MovieSectionGrid";

const China3dSection = () => {
  const { data: movies, isLoading } = usePopularMovies();

  return (
    <section>
      <SectionHeading
        title="Phim phổ biến"
        size="large"
        showViewAll
        viewAllLink="/category/popular"
      />
      <MovieSectionGrid movies={movies} isLoading={isLoading} />
    </section>
  );
};

export default China3dSection;
