import React, { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/Button/ButtonAdmin";
import { Select } from "@/components/Select/SelectAdmin";
import { Pagination } from "@/components/Pagination/Pagination";
import {
  AdminPageHeader,
  AdminCard,
  AdminSearchInput,
  AdminLoading,
  AdminEmptyState,
  AdminBadge,
} from "@/components/Admin";
import { Table } from "@/components/Table/TableAdmin";
import { TableRow } from "@/components/Table/TableRowAdmin";
import { EpisodeFormModal } from "../components/EpisodeFormModal";
import {
  episodeAdminService,
  Episode,
  MoviePickerItem,
} from "../services/episodeAdminService";
import {
  MOVIES_PICKER_PAGE_SIZE,
  EPISODES_PAGE_SIZE,
  EPISODES_PAGE_OPTIONS,
} from "../constants";
import {
  Clapperboard,
  Film,
  Pencil,
  Plus,
  Trash2,
  ChevronRight,
  X,
} from "lucide-react";
import clsx from "clsx";

const emptyEpisodeForm: Partial<Episode> = {
  episode_no: undefined,
  video_url: "",
  video_url_vip: "",
};

const AdminEpisodes: React.FC = () => {
  // —— Chọn phim ——
  const [movieSearch, setMovieSearch] = useState("");
  const [debouncedMovieSearch, setDebouncedMovieSearch] = useState("");
  const [moviePage, setMoviePage] = useState(1);
  const [movies, setMovies] = useState<MoviePickerItem[]>([]);
  const [moviePagination, setMoviePagination] = useState({
    page: 1,
    limit: MOVIES_PICKER_PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });
  const [moviesLoading, setMoviesLoading] = useState(true);

  const [selectedMovie, setSelectedMovie] = useState<{
    id: number;
    title: string;
    description?: string;
  } | null>(null);

  // —— Tập phim ——
  const [episodeSearch, setEpisodeSearch] = useState("");
  const [debouncedEpisodeSearch, setDebouncedEpisodeSearch] = useState("");
  const [episodePage, setEpisodePage] = useState(1);
  const [episodesPerPage, setEpisodesPerPage] = useState(EPISODES_PAGE_SIZE);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [episodePagination, setEpisodePagination] = useState({
    page: 1,
    limit: EPISODES_PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });
  const [episodesLoading, setEpisodesLoading] = useState(false);

  // —— Modal form ——
  const [showEpisodeModal, setShowEpisodeModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<Episode>>(emptyEpisodeForm);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedMovieSearch(movieSearch), 400);
    return () => clearTimeout(t);
  }, [movieSearch]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedEpisodeSearch(episodeSearch), 400);
    return () => clearTimeout(t);
  }, [episodeSearch]);

  useEffect(() => {
    setMoviePage(1);
  }, [debouncedMovieSearch]);

  useEffect(() => {
    setEpisodePage(1);
  }, [debouncedEpisodeSearch, episodesPerPage, selectedMovie?.id]);

  const loadMovies = useCallback(async () => {
    setMoviesLoading(true);
    try {
      const res = await episodeAdminService.getMoviesPaginated(
        moviePage,
        MOVIES_PICKER_PAGE_SIZE,
        debouncedMovieSearch
      );
      setMovies(res.data);
      setMoviePagination(res.pagination);
    } catch {
      toast.error("Không tải được danh sách phim");
    } finally {
      setMoviesLoading(false);
    }
  }, [moviePage, debouncedMovieSearch]);

  const loadEpisodes = useCallback(async () => {
    if (!selectedMovie) return;
    setEpisodesLoading(true);
    try {
      const res = await episodeAdminService.getEpisodesPaginated(
        selectedMovie.id,
        episodePage,
        episodesPerPage,
        debouncedEpisodeSearch
      );
      setEpisodes(res.data);
      setEpisodePagination(res.pagination);
    } catch {
      toast.error("Không tải được danh sách tập");
    } finally {
      setEpisodesLoading(false);
    }
  }, [selectedMovie, episodePage, episodesPerPage, debouncedEpisodeSearch]);

  useEffect(() => {
    loadMovies();
  }, [loadMovies]);

  useEffect(() => {
    loadEpisodes();
  }, [loadEpisodes]);

  const handleSelectMovie = async (movie: MoviePickerItem) => {
    try {
      const detail = await episodeAdminService.getMovieSummary(movie.id);
      setSelectedMovie({
        id: detail.id,
        title: detail.title,
        description: detail.description,
      });
      setEpisodePage(1);
      setEpisodeSearch("");
      setDebouncedEpisodeSearch("");
    } catch {
      toast.error("Không tải được thông tin phim");
    }
  };

  const handleClearMovie = () => {
    setSelectedMovie(null);
    setEpisodes([]);
  };

  const openAddModal = () => {
    setIsEditing(false);
    setFormData(emptyEpisodeForm);
    setShowEpisodeModal(true);
  };

  const openEditModal = (ep: Episode) => {
    setIsEditing(true);
    setFormData({ ...ep });
    setShowEpisodeModal(true);
  };

  const handleSaveEpisode = async () => {
    if (!selectedMovie) return;
    if (!formData.episode_no) {
      toast.error("Vui lòng điền số tập");
      return;
    }

    const trimmedTitle = String(formData.title ?? "").trim();
    const trimmedVideoUrl = String(formData.video_url ?? "").trim();
    const trimmedVipVideoUrl = String(formData.video_url_vip ?? "").trim();
    const payload = {
      movie_id: selectedMovie.id,
      episode_no: Number(formData.episode_no),
      title: trimmedTitle || undefined,
      video_url: trimmedVideoUrl || undefined,
      video_url_vip: trimmedVipVideoUrl || undefined,
    };

    try {
      if (isEditing && formData.id) {
        await episodeAdminService.updateEpisode(formData.id, payload);
        toast.success("Cập nhật tập thành công!");
      } else {
        await episodeAdminService.createEpisode(payload);
        toast.success("Thêm tập thành công!");
      }
      setShowEpisodeModal(false);
      setFormData(emptyEpisodeForm);
      setIsEditing(false);
      loadEpisodes();
      loadMovies();
    } catch {
      toast.error("Lưu tập thất bại");
    }
  };

  const handleDeleteEpisode = async (episodeNo: number) => {
    if (!selectedMovie) return;
    if (!window.confirm("Xóa tập phim này?")) return;
    try {
      await episodeAdminService.deleteEpisode(selectedMovie.id, episodeNo);
      toast.success("Đã xóa tập");
      if (episodes.length === 1 && episodePage > 1) {
        setEpisodePage((p) => p - 1);
      } else {
        loadEpisodes();
      }
      loadMovies();
    } catch {
      toast.error("Xóa tập thất bại");
    }
  };

  const epIndexStart =
    episodePagination.total === 0
      ? 0
      : (episodePage - 1) * episodesPerPage + 1;
  const epIndexEnd = Math.min(episodePage * episodesPerPage, episodePagination.total);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Quản lý tập phim"
        description="Bước 1: Chọn phim (có tìm kiếm & phân trang). Bước 2: Quản lý tập trong bảng — form mở bằng modal, không cần scroll dài."
      />

      {/* Bước 1: Chọn phim */}
      <AdminCard padding="none">
        <div className="border-b border-slate-200/80 px-4 py-4 dark:border-slate-800 sm:px-6">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
              1
            </span>
            <Film size={18} className="text-indigo-500" />
            Chọn phim
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Tối đa {MOVIES_PICKER_PAGE_SIZE} phim mỗi trang — không cần kéo danh sách dài.
          </p>
        </div>

        <div className="border-b border-slate-200/80 p-4 dark:border-slate-800 sm:px-6">
          <AdminSearchInput
            placeholder="Tìm phim theo tên, slug..."
            value={movieSearch}
            onChange={(e) => setMovieSearch(e.target.value)}
            wrapperClassName="max-w-md"
          />
        </div>

        {moviesLoading ? (
          <AdminLoading message="Đang tải phim..." />
        ) : movies.length === 0 ? (
          <div className="p-6">
            <AdminEmptyState title="Không có phim" description="Thử từ khóa khác." />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto px-2 pb-2 sm:px-4">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800">
                    <th className="px-4 py-3">Tiêu đề</th>
                    <th className="px-4 py-3 w-24">Số tập</th>
                    <th className="px-4 py-3 w-28 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {movies.map((m) => (
                    <tr
                      key={m.id}
                      className={clsx(
                        "transition-colors",
                        selectedMovie?.id === m.id
                          ? "bg-indigo-50/80 dark:bg-indigo-500/10"
                          : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      )}
                    >
                      <td className="px-4 py-3">
                        <span className="line-clamp-1 font-medium text-slate-900 dark:text-white">
                          {m.title}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <AdminBadge variant="info">{m.episodesCount ?? 0}</AdminBadge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {selectedMovie?.id === m.id ? (
                          <AdminBadge variant="success">Đang chọn</AdminBadge>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleSelectMovie(m)}
                          >
                            Chọn
                            <ChevronRight size={14} className="ml-1" />
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-200/80 px-4 pb-4 pt-2 dark:border-slate-800">
              <Pagination
                currentPage={moviePage}
                totalPages={moviePagination.totalPages}
                onPageChange={setMoviePage}
              />
            </div>
          </>
        )}
      </AdminCard>

      {/* Bước 2: Quản lý tập */}
      {!selectedMovie ? (
        <AdminCard className="flex min-h-[200px] flex-col items-center justify-center text-center">
          <Clapperboard size={40} className="mb-3 text-slate-300" />
          <p className="text-slate-600 dark:text-slate-400">
            Chọn một phim ở bước 1 để quản lý tập
          </p>
        </AdminCard>
      ) : (
        <AdminCard padding="none">
          <div className="flex flex-col gap-4 border-b border-slate-200/80 p-4 dark:border-slate-800 sm:flex-row sm:items-start sm:justify-between sm:p-6">
            <div className="min-w-0 flex-1">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                  2
                </span>
                <Clapperboard size={18} className="text-indigo-500" />
                Tập phim
              </h2>
              <p className="mt-1 truncate text-lg font-bold text-slate-900 dark:text-white">
                {selectedMovie.title}
              </p>
              {selectedMovie.description && (
                <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                  {selectedMovie.description}
                </p>
              )}
              <p className="mt-2 text-sm text-slate-500">
                Tổng {episodePagination.total} tập
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={handleClearMovie}>
                <X size={14} className="mr-1" />
                Đổi phim
              </Button>
              <Button variant="primary" size="sm" onClick={openAddModal}>
                <Plus size={14} className="mr-1" />
                Thêm tập
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-b border-slate-200/80 p-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <AdminSearchInput
              placeholder="Tìm theo số tập hoặc tên..."
              value={episodeSearch}
              onChange={(e) => setEpisodeSearch(e.target.value)}
              wrapperClassName="w-full sm:max-w-xs"
            />
            <Select
              options={EPISODES_PAGE_OPTIONS.map((n) => ({
                value: n,
                label: `${n} tập / trang`,
              }))}
              value={episodesPerPage}
              onChange={(e) => setEpisodesPerPage(Number(e.target.value))}
              className="w-36"
            />
          </div>

          {episodesLoading ? (
            <AdminLoading message="Đang tải tập phim..." />
          ) : episodes.length === 0 ? (
            <div className="p-6">
              <AdminEmptyState
                title={debouncedEpisodeSearch ? "Không tìm thấy tập" : "Chưa có tập nào"}
                description={
                  debouncedEpisodeSearch
                    ? "Thử từ khóa khác."
                    : 'Bấm "Thêm tập" để tạo tập đầu tiên.'
                }
              />
            </div>
          ) : (
            <>
              <div className="px-2 pb-2 sm:px-4">
                <Table headers={["STT", "Số tập", "Tiêu đề", "Video URL", "Thao tác"]}>
                  {episodes.map((ep, idx) => (
                    <TableRow key={ep.id}>
                      <td className="whitespace-nowrap px-6 py-3 text-sm text-slate-500">
                        {epIndexStart + idx}
                      </td>
                      <td className="px-6 py-3">
                        <AdminBadge variant="purple">Tập {ep.episode_no}</AdminBadge>
                      </td>
                      <td className="max-w-[200px] truncate px-6 py-3 text-sm font-medium text-slate-900 dark:text-white">
                        {ep.title?.trim() || "—"}
                      </td>
                      <td className="max-w-[240px] truncate px-6 py-3 text-xs text-slate-500">
                        {ep.video_url}
                      </td>
                      <td className="px-6 py-3">
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => openEditModal(ep)}>
                            <Pencil size={14} />
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleDeleteEpisode(ep.episode_no)}
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </td>
                    </TableRow>
                  ))}
                </Table>
              </div>
              <div className="border-t border-slate-200/80 px-4 pb-4 pt-2 dark:border-slate-800">
                <p className="mb-2 text-sm text-slate-500">
                  Hiển thị {epIndexStart}–{epIndexEnd} / {episodePagination.total} tập
                </p>
                <Pagination
                  currentPage={episodePage}
                  totalPages={episodePagination.totalPages}
                  onPageChange={setEpisodePage}
                />
              </div>
            </>
          )}
        </AdminCard>
      )}

      {selectedMovie && (
        <EpisodeFormModal
          isOpen={showEpisodeModal}
          isEditing={isEditing}
          movieTitle={selectedMovie.title}
          formData={formData}
          onClose={() => {
            setShowEpisodeModal(false);
            setFormData(emptyEpisodeForm);
            setIsEditing(false);
          }}
          onChange={(field, value) => setFormData((prev) => ({ ...prev, [field]: value }))}
          onSave={handleSaveEpisode}
        />
      )}
    </div>
  );
};

export default AdminEpisodes;
