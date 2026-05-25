import { SectionHeading } from "@/components/Section";
import { useAddRecentlyMovies } from "../QueryHooks";
import { MovieSectionGrid } from "./MovieSectionGrid";

const AddRecentlySection = () => {
  const { data: movies, isLoading } = useAddRecentlyMovies();

  return (
    <section>
      <SectionHeading
        title="Phim mới thêm"
        size="large"
        showViewAll
        viewAllLink="/category/add-recently"
      />
      <MovieSectionGrid movies={movies} isLoading={isLoading} />
    </section>
  );
};

export default AddRecentlySection;
