import { useState, useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { useParams, Link } from "react-router-dom";
import { Film } from "lucide-react";
import VideoWatching from "./VideoWatching";
import VideoLinks from "./VideoLinks";
import WatchingSkeleton from "./WatchingSkeleton";
import EpisodeButton from "@/components/Button/buttonEpisodes";
import { SectionHeading } from "@/components/Section";
import { useMovieWatchingSlug } from "../QueryHooks";
import { Episode } from "../types";
import { RootState } from "@/modules/Auth/store/store";
const SectionEpisode = () => {
  const { slug } = useParams();
  const { data, isLoading, isError } = useMovieWatchingSlug(slug || "");
  const [selectedEpisode, setSelectedEpisode] = useState<number | null>(null);
  const [currentVideoUrl, setCurrentVideoUrl] = useState("");
  const [activeLink, setActiveLink] = useState<"standard" | "vip">("standard");
  const [showVipAlert, setShowVipAlert] = useState(false);

  const currentUser = useSelector((state: RootState) => state.auth.currentUser);
  const episodes = useMemo(() => data?.episodes ?? [], [data?.episodes]);

  useEffect(() => {
    if (episodes.length > 0 && selectedEpisode === null) {
      setSelectedEpisode(episodes[0].id);
    }
  }, [episodes, selectedEpisode]);

  const currentEpisode = episodes.find((ep: Episode) => ep.id === selectedEpisode);

  useEffect(() => {
    if (currentEpisode?.video_url) {
      setCurrentVideoUrl(currentEpisode.video_url);
      setActiveLink("standard");
    }
  }, [currentEpisode?.id, currentEpisode?.video_url]);

  const videoUrl = currentEpisode?.video_url || "";
  const videoUrlVip = currentEpisode?.video_url_vip || null;
  const isUserVip = currentUser?.isVip || false;

  const handleSelectStandard = () => {
    if (videoUrl) {
      setCurrentVideoUrl(videoUrl);
      setActiveLink("standard");
    }
  };

  const handleSelectVip = () => {
    if (!isUserVip) {
      setShowVipAlert(true);
      return;
    }
    if (videoUrlVip) {
      setCurrentVideoUrl(videoUrlVip);
      setActiveLink("vip");
    }
  };

  if (isLoading) return <WatchingSkeleton />;

  if (isError) {
    return (
      <div className="rounded-2xl bg-[#12122a] p-10 text-center ring-1 ring-white/10">
        <p className="text-base text-slate-400 sm:text-lg">
          Không tải được dữ liệu xem phim.
        </p>
        <Link
          to={`/movie-detail/${slug}`}
          className="mt-4 inline-block text-sm font-semibold text-violet-400 hover:text-violet-300"
        >
          ← Quay lại chi tiết phim
        </Link>
      </div>
    );
  }

  if (episodes.length === 0) {
    return (
      <div className="rounded-2xl bg-[#12122a] p-10 text-center ring-1 ring-white/10">
        <Film className="mx-auto mb-3 text-violet-400" size={40} />
        <p className="text-base text-slate-400 sm:text-lg">
          Phim chưa có tập để xem.
        </p>
        <Link
          to={`/movie-detail/${slug}`}
          className="mt-4 inline-block text-sm font-semibold text-violet-400 hover:text-violet-300"
        >
          ← Quay lại chi tiết phim
        </Link>
      </div>
    );
  }

  return (
    <section className="space-y-6 lg:space-y-8">
      <VideoWatching
        src={currentVideoUrl}
        userId={currentUser?.id}
        movieId={data?.id}
        episodeId={currentEpisode?.id}
      />

      {currentEpisode && (videoUrl || videoUrlVip) && (
        <VideoLinks
          standardUrl={videoUrl}
          vipUrl={videoUrlVip}
          isVip={isUserVip}
          activeType={activeLink}
          onSelectStandard={handleSelectStandard}
          onSelectVip={handleSelectVip}
        />
      )}

      {showVipAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#12122a] p-6 text-center ring-1 ring-amber-500/30 sm:p-8">
            <div className="mb-4 text-5xl">👑</div>
            <h2 className="font-oswald text-xl font-bold uppercase tracking-wide text-white sm:text-2xl">
              Cần nâng cấp VIP
            </h2>
            <p className="mt-3 text-sm text-slate-400 sm:text-base">
              Nâng cấp VIP để xem link video chất lượng cao hơn.
            </p>
            <button
              type="button"
              onClick={() => setShowVipAlert(false)}
              className="mt-6 w-full rounded-xl bg-gradient-to-r from-amber-500 to-amber-700 py-3 text-sm font-bold uppercase tracking-wider text-white transition hover:from-amber-400 hover:to-amber-600"
            >
              Đã hiểu
            </button>
          </div>
        </div>
      )}

      {currentEpisode && (
        <div className="rounded-2xl bg-gradient-to-r from-violet-600/20 to-red-600/15 p-4 ring-1 ring-violet-500/30 sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 sm:text-sm">
            Đang xem
          </p>
          <p className="mt-1 font-oswald text-2xl font-bold text-white sm:text-3xl">
            Tập {currentEpisode.episode_no}
          </p>
        </div>
      )}

      <div className="rounded-2xl bg-[#12122a] p-5 ring-1 ring-white/10 sm:p-6 lg:p-7">
        <SectionHeading
          title={`Danh sách tập (${episodes.length})`}
          size="medium"
        />
        <div className="mt-5 grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12">
          {episodes.map((episode: Episode) => (
            <EpisodeButton
              key={episode.id}
              label={episode.episode_no}
              onClick={() => setSelectedEpisode(episode.id)}
              isActive={episode.id === selectedEpisode}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default SectionEpisode;

