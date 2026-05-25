import SlideHomePage from "../component/SlideHomePage";
import AddRecentlySection from "../component/AddRecentlySection";
import TopViewSection from "../component/TopViewSection";
import NewCommentSection from "../component/NewCommentSection";
import AnimeSection from "../component/AnimeSection";
import China3dSection from "../component/China3dSection";

const HomePage = () => {
  return (
    <div className="relative min-h-screen w-full bg-[rgb(3,3,43)]">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -left-20 top-0 h-48 w-48 rounded-full bg-violet-600/10 blur-3xl" />
        <div className="absolute right-0 top-1/4 h-40 w-40 rounded-full bg-fuchsia-600/8 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-3xl px-4 py-6 md:max-w-[56.3rem] md:px-6 md:py-8 lg:max-w-6xl lg:px-5">
        {/* Banner — full width, phía trên */}
        <SlideHomePage />

        {/* Nội dung — phía dưới banner */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px] lg:gap-6">
          <div className="min-w-0 space-y-8 md:space-y-9">
            <AnimeSection />
            <China3dSection />
            <AddRecentlySection />
          </div>

          <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
            <TopViewSection />
            <NewCommentSection />
          </aside>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
