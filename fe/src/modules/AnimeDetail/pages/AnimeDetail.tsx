import MovieDetailBreadcrumb from "../component/MovieDetailBreadcrumb";
import SectionAnimeInfo from "../component/SectionAnimeInfo";
import SectionComment from "../component/SectionComment";

const AnimeDetail = () => {
  return (
    <div className="relative min-h-screen w-full bg-[rgb(3,3,43)]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -left-20 top-0 h-48 w-48 rounded-full bg-violet-600/10 blur-3xl" />
        <div className="absolute right-0 top-1/4 h-40 w-40 rounded-full bg-fuchsia-600/8 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-8 lg:max-w-6xl xl:max-w-7xl xl:px-8">
        <MovieDetailBreadcrumb />

        <div className="mt-6 space-y-10 md:mt-10 md:space-y-12">
          <SectionAnimeInfo />
          <div className="h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent" />
          <SectionComment />
        </div>
      </div>
    </div>
  );
};

export default AnimeDetail;
