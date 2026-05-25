import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { useState } from "react";
import { useBannerMovies } from "../QueryHooks";
import { Link } from "react-router-dom";
import { getMediaUrl } from "@/helpers/media";

/** Banner full width cùng khung với phần nội dung bên dưới */
const SlideHomePage = () => {
  const getShortDescription = (text: string, wordCount = 10) => {
    if (!text) return "";
    const words = text.split(" ");
    return words.slice(0, wordCount).join(" ") + (words.length > wordCount ? "..." : "");
  };

  const { data: banners, isLoading } = useBannerMovies();
  const [activeIndex, setActiveIndex] = useState(0);

  if (isLoading) {
    return (
      <div className="h-[340px] w-full animate-pulse overflow-hidden rounded-xl bg-white/5 ring-1 ring-white/10 sm:h-[400px] md:h-[450px]" />
    );
  }

  if (!banners || banners.length === 0) return null;

  const handlePrev = () =>
    setActiveIndex((prev) => (prev - 1 + banners.length) % banners.length);
  const handleNext = () =>
    setActiveIndex((prev) => (prev + 1) % banners.length);

  const currentBanner = banners[activeIndex];
  const bannerImage = getMediaUrl(currentBanner.banner_img || currentBanner.img_url);

  return (
    <section className="w-full">
      <div className="relative">
        <div
          className="relative h-[340px] w-full overflow-hidden rounded-xl bg-slate-900 ring-1 ring-white/10 sm:h-[400px] md:h-[450px]"
          style={{
            backgroundImage: bannerImage ? `url(${bannerImage})` : undefined,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[rgb(3,3,43)]/95 via-[rgb(3,3,43)]/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[rgb(3,3,43)]/70 via-transparent to-transparent" />

          <div
            key={activeIndex}
            className="absolute bottom-0 left-0 z-10 max-w-lg p-4 sm:p-5"
          >
            <span className="mb-1.5 inline-block rounded-md bg-red-600/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
              Nổi bật
            </span>
            <h1 className="font-oswald line-clamp-2 text-lg font-bold leading-tight text-white sm:text-xl md:text-2xl">
              {currentBanner.title}
            </h1>
            <p className="mt-1.5 line-clamp-2 text-xs text-slate-300 sm:text-sm">
              {getShortDescription(currentBanner.description, 12)}
            </p>
            <Link
              to={`/movie-watching/${currentBanner.slug}`}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-red-500 sm:text-sm"
            >
              <Play size={16} className="fill-white" />
              Xem ngay
            </Link>
          </div>
        </div>

        <button
          type="button"
          onClick={handlePrev}
          aria-label="Slide trước"
          className="absolute left-2 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white ring-1 ring-white/20 backdrop-blur-sm transition hover:bg-violet-600/80"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          onClick={handleNext}
          aria-label="Slide sau"
          className="absolute right-2 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white ring-1 ring-white/20 backdrop-blur-sm transition hover:bg-violet-600/80"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="mt-2 flex justify-center gap-1.5">
        {banners.map((_: unknown, i: number) => (
          <button
            key={i}
            type="button"
            aria-label={`Slide ${i + 1}`}
            onClick={() => setActiveIndex(i)}
            className={`h-1.5 rounded-full transition-all ${
              i === activeIndex ? "w-5 bg-violet-500" : "w-1.5 bg-white/30 hover:bg-white/50"
            }`}
          />
        ))}
      </div>
    </section>
  );
};

export default SlideHomePage;
