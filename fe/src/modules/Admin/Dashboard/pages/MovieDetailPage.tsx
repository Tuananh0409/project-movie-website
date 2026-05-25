import React from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../../Auth/store/store";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, MessageSquare, Star, Hash } from "lucide-react";
import { useMovieDetail } from "../hooks/useAdmin";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Button } from "@/components/Button/ButtonAdmin";
import {
  AdminPageHeader,
  AdminCard,
  AdminStatCard,
  AdminBadge,
  AdminLoading,
} from "@/components/Admin";
import { getFullImageUrl } from "../utils/imageUrl";

const MovieDetailPage: React.FC = () => {
  const { movieId } = useParams<{ movieId: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, currentUser } = useSelector(
    (state: RootState) => state.auth
  );
  const { data: movie, isLoading, error } = useMovieDetail(Number(movieId));

  if (!isAuthenticated || !currentUser || currentUser.role !== "admin") {
    return (
      <AdminCard className="flex min-h-[50vh] flex-col items-center justify-center text-center">
        <p className="mb-2 text-4xl">🔒</p>
        <p className="mb-4 font-semibold text-slate-900 dark:text-white">
          Chỉ quản trị viên mới có thể truy cập
        </p>
        <Button variant="primary" onClick={() => navigate("/")}>
          Quay lại trang chủ
        </Button>
      </AdminCard>
    );
  }

  if (isLoading) {
    return <AdminLoading message="Đang tải chi tiết phim..." />;
  }

  if (error || !movie) {
    return (
      <AdminCard className="flex min-h-[50vh] flex-col items-center justify-center text-center">
        <p className="mb-4 text-red-600 dark:text-red-400">Không tìm thấy phim</p>
        <Button variant="primary" onClick={() => navigate("/admin/dashboard")}>
          Về dashboard
        </Button>
      </AdminCard>
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={movie.title}
        description={`Slug: ${movie.slug}`}
        action={
          <Button variant="outline" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} className="mr-1.5" />
            Quay lại
          </Button>
        }
      />

      {/* Hero card */}
      <AdminCard padding="none" className="overflow-hidden">
        <div className="grid md:grid-cols-[280px_1fr]">
          <div className="relative aspect-[2/3] bg-slate-200 dark:bg-slate-800 md:aspect-auto md:min-h-[320px]">
            <img
              src={getFullImageUrl(movie.img_url)}
              alt={movie.title}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent md:hidden" />
          </div>

          <div className="flex flex-col justify-center p-6 sm:p-8">
            <div className="mb-4 flex flex-wrap gap-2">
              {movie.status && <AdminBadge variant="success">{movie.status}</AdminBadge>}
              {movie.type && <AdminBadge variant="info">{movie.type}</AdminBadge>}
              {movie.quality && <AdminBadge variant="purple">{movie.quality}</AdminBadge>}
            </div>

            <h2 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
              {movie.title}
            </h2>

            {movie.rating != null && (
              <p className="mt-2 flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                <Star size={18} fill="currentColor" />
                <span className="font-semibold">{movie.rating}</span>
                <span className="text-sm text-slate-500">/ 10</span>
              </p>
            )}

            <div className="mt-6 grid grid-cols-2 gap-4">
              <AdminStatCard
                label="Lượt xem"
                value={(movie.totalViews ?? 0).toLocaleString("vi-VN")}
                icon={Eye}
                accent="blue"
              />
              <AdminStatCard
                label="Bình luận"
                value={movie.totalComments ?? 0}
                icon={MessageSquare}
                accent="green"
              />
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
              <Hash size={16} className="mt-0.5 shrink-0 text-slate-400" />
              <p className="break-all font-mono text-xs text-slate-600 dark:text-slate-400">
                {movie.slug}
              </p>
            </div>
          </div>
        </div>
      </AdminCard>

      {/* Chart */}
      {movie.viewsTrend && movie.viewsTrend.length > 0 && (
        <AdminCard>
          <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
            Xu hướng lượt xem (7 ngày)
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={movie.viewsTrend} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
              <XAxis dataKey="date" className="text-xs" stroke="#94a3b8" />
              <YAxis className="text-xs" stroke="#94a3b8" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  border: "1px solid #334155",
                  borderRadius: "12px",
                  color: "#f8fafc",
                }}
              />
              <Line
                type="monotone"
                dataKey="views"
                stroke="#6366f1"
                strokeWidth={2}
                dot={{ fill: "#6366f1", r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </AdminCard>
      )}

      {/* Comments */}
      {movie.comments && movie.comments.length > 0 && (
        <AdminCard>
          <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
            Bình luận gần đây ({movie.comments.length})
          </h3>
          <div className="space-y-3">
            {movie.comments.slice(0, 8).map((comment: {
              id: number;
              content: string;
              created_at: string;
              user?: { username?: string };
            }) => (
              <div
                key={comment.id}
                className="rounded-xl border border-slate-100 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-900 dark:text-white">
                    {comment.user?.username || "Ẩn danh"}
                  </span>
                  <span className="shrink-0 text-xs text-slate-500">
                    {new Date(comment.created_at).toLocaleDateString("vi-VN")}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {comment.content}
                </p>
              </div>
            ))}
          </div>
        </AdminCard>
      )}
    </div>
  );
};

export default MovieDetailPage;
