import React from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../Auth/store/store";
import {
  OverviewCard,
  ViewsChart,
  TopMoviesChart,
  CategoryChart,
  RecentActivities,
} from "./components";
import {
  useAdminStats,
  useViewsTrend,
  useTopMovies,
  useCategoryDistribution,
  useRecentActivities,
} from "./hooks/useAdmin";
import { useNavigate } from "react-router-dom";
import { BarChart3, TrendingUp } from "lucide-react";

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, currentUser } = useSelector(
    (state: RootState) => state.auth
  );

  if (!isAuthenticated || !currentUser) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="mb-2 text-4xl">🚀</p>
          <p className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
            Vui lòng đăng nhập để xem bảng điều khiển
          </p>
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            Đăng nhập
          </button>
        </div>
      </div>
    );
  }

  if (currentUser.role !== "admin") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="mb-2 text-4xl">🔒</p>
          <p className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
            Chỉ quản trị viên mới có thể truy cập
          </p>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            Quay lại trang chủ
          </button>
        </div>
      </div>
    );
  }

  const { data: stats, isLoading: statsLoading } = useAdminStats();
  const { data: viewsTrend, isLoading: trendLoading } = useViewsTrend();
  const { data: topMovies, isLoading: moviesLoading } = useTopMovies();
  const { data: categoryDist, isLoading: categoryLoading } =
    useCategoryDistribution();
  const { data: activities, isLoading: activitiesLoading } =
    useRecentActivities();

  const isLoading =
    statsLoading ||
    trendLoading ||
    moviesLoading ||
    categoryLoading ||
    activitiesLoading;

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-indigo-600 dark:border-slate-700 dark:border-t-indigo-400" aria-hidden />
          <p className="mt-4 text-slate-600 dark:text-slate-400">Đang tải dữ liệu...</p>
        </div>
      </div>
    );
  }

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Chào buổi sáng";
    if (h < 18) return "Chào buổi chiều";
    return "Chào buổi tối";
  };

  return (
    <div className="space-y-8">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-6 text-white shadow-lg shadow-indigo-500/20 sm:p-8">
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-violet-400/20 blur-xl" aria-hidden />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-indigo-100">
              {greeting()}, {currentUser.username} 👋
            </p>
            <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
              Bảng điều khiển quản trị
            </h2>
            <p className="mt-2 max-w-lg text-sm text-indigo-100/90">
              Theo dõi thống kê phim, người dùng, lượt xem và hoạt động gần đây.
            </p>
          </div>
          <div className="flex shrink-0 gap-3">
            <div className="flex items-center gap-2 rounded-xl bg-white/15 px-4 py-3 backdrop-blur-sm">
              <BarChart3 size={22} />
              <div>
                <p className="text-xs text-indigo-100">Tổng lượt xem</p>
                <p className="text-lg font-bold">
                  {(stats?.totalViews ?? 0).toLocaleString("vi-VN")}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-white/15 px-4 py-3 backdrop-blur-sm">
              <TrendingUp size={22} />
              <div>
                <p className="text-xs text-indigo-100">Phim</p>
                <p className="text-lg font-bold">{stats?.totalMovies ?? 0}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <OverviewCard
          title="Tổng phim"
          value={stats?.totalMovies || 0}
          icon="movie"
          accent="indigo"
          trend={12}
        />
        <OverviewCard
          title="Người dùng"
          value={stats?.totalUsers || 0}
          icon="user"
          accent="blue"
          trend={8}
        />
        <OverviewCard
          title="Lượt xem"
          value={stats?.totalViews || 0}
          icon="view"
          accent="emerald"
          trend={15}
        />
        <OverviewCard
          title="Bình luận"
          value={stats?.totalComments || 0}
          icon="comment"
          accent="amber"
          trend={-3}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {viewsTrend && <ViewsChart data={viewsTrend} />}
        {topMovies && <TopMoviesChart data={topMovies} />}
        {categoryDist && <CategoryChart data={categoryDist} />}
      </div>

      {activities && <RecentActivities activities={activities} />}
    </div>
  );
};

export default AdminDashboard;
