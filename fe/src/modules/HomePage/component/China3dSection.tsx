import { SectionHeading } from "@/components/Section";
import { useChina3dMovies } from "../QueryHooks";
import { MovieSectionGrid } from "./MovieSectionGrid";

const China3dSection = () => {
  const { data: movies, isLoading } = useChina3dMovies();

  return (
    <section>
      <SectionHeading
        title="Phim phổ biến"
        size="large"
        showViewAll
        viewAllLink="/category/china-3d"
      />
      <MovieSectionGrid movies={movies} isLoading={isLoading} />
    </section>
  );
};

export default China3dSection;
