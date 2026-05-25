import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { Eye, Send } from "lucide-react";
import { toast } from "react-toastify";
import AvatarCircle from "@/components/Button/buttonAvatar";
import InputComment from "@/components/Input/InputComment";
import { SectionHeading } from "@/components/Section";
import { useMovieDetailSlug } from "../QueryHooks";
import { Comment } from "../types";
import { RootState } from "@/modules/Auth/store/store";
import {
  deleteComment,
  postComment,
  updateComment,
} from "../services/AnimeDetaild.services";
import { formatCompactNumber } from "@/helpers/media";

const SectionComment = () => {
  const { slug } = useParams();
  const { data } = useMovieDetailSlug(slug || "");
  const movieId = data?.id;

  const currentUser = useSelector((state: RootState) => state.auth.currentUser);
  const tokenRaw = useSelector((state: RootState) => state.auth.accessToken);
  const token = tokenRaw ? tokenRaw.replace(/^"|"$/g, "") : null;

  const [comments, setComments] = useState<Comment[]>([]);
  const [comment, setComment] = useState("");
  const [visibleCount, setVisibleCount] = useState(5);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editContent, setEditContent] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    if (data?.comments) {
      setComments(data.comments);
    }
  }, [data?.comments]);

  const handleDeleteComment = async (id: number) => {
    try {
      await deleteComment(id);
      setComments((prev) => prev.filter((c) => c.id !== id));
      toast.success("Xóa bình luận thành công");
    } catch {
      toast.error("Không thể xóa bình luận");
    }
  };

  const handleUpdateComment = async (id: number, content: string) => {
    try {
      const res = await updateComment(id, content);
      setComments((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, content: res.data.content, edited: true } : c
        )
      );
      setEditingId(null);
      setEditContent("");
      toast.success("Cập nhật bình luận thành công");
    } catch {
      toast.error("Không thể cập nhật bình luận");
    }
  };

  const handlePostComment = async () => {
    if (!token || !movieId) {
      navigate("/login");
      return toast.error("Vui lòng đăng nhập để bình luận");
    }
    if (!comment.trim()) return toast.error("Vui lòng nhập bình luận");

    try {
      const res = await postComment(movieId, comment);
      setComments((prev) => [{ ...res.data, timeAgo: "vừa xong" }, ...prev]);
      setComment("");
      toast.success("Gửi bình luận thành công");
    } catch {
      toast.error("Không thể gửi bình luận");
    }
  };

  const formatTime = (timeAgo?: string) => {
    if (!timeAgo) return "";
    return timeAgo.replace(/\(s\)/g, "") + "";
  };

  return (
    <section className="space-y-8">
      <div className="rounded-2xl bg-[#12122a] p-5 ring-1 ring-white/10 sm:p-6 lg:p-7">
        <SectionHeading title="Để lại bình luận" size="medium" />
        <div className="mt-5 space-y-4">
          <InputComment
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Chia sẻ ý kiến của bạn về bộ phim..."
            className="min-h-[120px] rounded-xl border-white/10 bg-white/5 text-base sm:min-h-[140px] sm:text-lg focus:ring-violet-500"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handlePostComment}
              className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-red-600 to-violet-600 px-6 py-3 text-sm font-bold uppercase tracking-wider text-white transition hover:from-red-500 hover:to-violet-500 sm:px-8 sm:text-base"
            >
              <Send size={18} />
              Gửi bình luận
            </button>
          </div>
        </div>
      </div>

      <div>
        <SectionHeading
          title={`Bình luận (${comments.length})`}
          size="medium"
        />

        <div className="mt-5 max-h-[640px] space-y-4 overflow-y-auto pr-1 sm:max-h-[720px]">
          {comments.length === 0 ? (
            <div className="rounded-2xl bg-[#12122a] py-12 text-center ring-1 ring-white/10 sm:py-14">
              <p className="text-base text-slate-400 sm:text-lg">
                Chưa có bình luận nào. Hãy là người đầu tiên!
              </p>
            </div>
          ) : (
            <>
              {comments.slice(0, visibleCount).map((c) => (
                <article
                  key={c.id}
                  className="rounded-2xl bg-[#12122a] p-5 ring-1 ring-white/10 transition hover:ring-violet-400/25 sm:p-6"
                >
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-start gap-4">
                      <AvatarCircle
                        src={c.user.avatar}
                        username={c.user.username}
                        size={48}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-base font-semibold text-white sm:text-lg">
                          {c.user.username}
                        </p>
                        <p className="text-sm text-slate-500">
                          {formatTime(c.timeAgo)}
                          {c.edited ? " (đã sửa)" : ""}
                        </p>
                      </div>
                    </div>
                    {c.view !== undefined && (
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-sm text-slate-400">
                        <Eye size={16} className="text-violet-400" />
                        {formatCompactNumber(c.view)}
                      </span>
                    )}
                  </div>

                  {editingId === c.id ? (
                    <div className="space-y-2">
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="w-full resize-none rounded-xl border-0 bg-white/5 p-4 text-base text-white ring-1 ring-white/15 focus:outline-none focus:ring-2 focus:ring-violet-500 sm:text-lg"
                        rows={4}
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-lg px-4 py-1.5 text-sm text-slate-400 ring-1 ring-white/10 hover:bg-white/5"
                        >
                          Hủy
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateComment(c.id, editContent)}
                          className="rounded-lg bg-violet-600/80 px-4 py-1.5 text-sm font-semibold text-white hover:bg-violet-600"
                        >
                          Lưu
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-base leading-relaxed text-slate-300 sm:text-lg">
                      {c.content}
                    </p>
                  )}

                  {editingId !== c.id && currentUser?.id === c.user.id && (
                    <div className="mt-3 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(c.id);
                          setEditContent(c.content);
                        }}
                        className="rounded-lg px-4 py-1.5 text-sm text-violet-300 ring-1 ring-violet-500/30 hover:bg-violet-600/10"
                      >
                        Sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteComment(c.id)}
                        className="rounded-lg px-4 py-1.5 text-sm text-red-300 ring-1 ring-red-500/30 hover:bg-red-600/10"
                      >
                        Xóa
                      </button>
                    </div>
                  )}
                </article>
              ))}

              {visibleCount < comments.length && (
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + 5)}
                  className="w-full rounded-xl bg-white/5 py-3.5 text-sm font-semibold uppercase tracking-wide text-slate-300 ring-1 ring-white/10 transition hover:bg-violet-600/10 hover:text-white hover:ring-violet-400/30 sm:py-4 sm:text-base"
                >
                  Xem thêm ({comments.length - visibleCount} bình luận)
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default SectionComment;



