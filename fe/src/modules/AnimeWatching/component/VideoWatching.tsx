import { useEffect } from "react";
import { getMediaUrl } from "@/helpers/media";
import { createView } from "../services/AnimeWatching.services";

interface VideoWatchingProps {
  src: string;
  userId?: number;
  movieId?: number;
  episodeId?: number;
  alt?: string;
}

const VideoWatching = ({
  src,
  userId,
  movieId,
  episodeId,
  alt = "Video Watching",
}: VideoWatchingProps) => {
  const videoSrc = getMediaUrl(src) || src;

  useEffect(() => {
    if (!userId || !movieId || !episodeId) return;

    const handleCreateView = async () => {
      try {
        await createView(userId, movieId, episodeId);
      } catch (err) {
        console.error("Error creating view:", err);
      }
    };

    handleCreateView();
  }, [userId, movieId, episodeId]);

  return (
    <div className="relative w-full">
      <div className="pointer-events-none absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-red-600/30 via-violet-600/30 to-fuchsia-600/30 blur-sm" />
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black ring-1 ring-white/10">
        {videoSrc ? (
          <video
            key={`${episodeId}-${videoSrc}`}
            src={videoSrc}
            controls
            playsInline
            className="h-full w-full bg-black object-contain"
          >
            {alt}
          </video>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400 sm:text-base">
            Chưa có video cho tập này
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoWatching;

