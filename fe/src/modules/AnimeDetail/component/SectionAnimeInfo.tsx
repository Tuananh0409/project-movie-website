import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import AnimeDetails from "./AnimeDetailInfo";
import MovieDetailSkeleton from "./MovieDetailSkeleton";
import { useMovieDetailSlug } from "../QueryHooks";
import { handleFollowApi } from "../services/AnimeDetaild.services";
import { RootState } from "@/modules/Auth/store/store";

const SectionAnimeInfo = () => {
  const { slug } = useParams();
  const { data, isLoading, isError } = useMovieDetailSlug(slug || "");

  const tokenRaw = useSelector((state: RootState) => state.auth.accessToken);
  const token = tokenRaw ? tokenRaw.replace(/^"|"$/g, "") : null;
  const userId = Number(useSelector((state: RootState) => state.auth.currentUser?.id));

  const navigate = useNavigate();
  const [isFollowed, setIsFollowed] = useState(false);

  useEffect(() => {
    if (data?.isFollowed !== undefined) {
      setIsFollowed(data.isFollowed);
    }
  }, [data?.isFollowed]);

  const handleFollow = async () => {
    if (!token) {
      navigate("/login");
      return toast.error("Vui lòng đăng nhập để theo dõi");
    }
    if (!data?.id) return;

    const next = !isFollowed;
    setIsFollowed(next);
    try {
      await handleFollowApi(data.id, userId);
    } catch {
      setIsFollowed(!next);
      toast.error("Không thể cập nhật theo dõi");
    }
  };

  if (isLoading) return <MovieDetailSkeleton />;

  if (isError || !data) {
    return (
      <div className="rounded-xl bg-[#12122a] p-8 text-center ring-1 ring-white/10">
        <p className="text-sm text-slate-400">Không tải được thông tin phim.</p>
      </div>
    );
  }

  return (
    <AnimeDetails
      movie={data}
      isFollowed={isFollowed}
      onFollowChange={handleFollow}
      slug={slug}
    />
  );
};

export default SectionAnimeInfo;
