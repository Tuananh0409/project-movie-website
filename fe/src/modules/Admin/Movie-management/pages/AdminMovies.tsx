import { useState, useEffect } from "react";
import { Button } from "@/components/Button/ButtonAdmin";
import { Select } from "@/components/Select/SelectAdmin";
import { Pagination } from "@/components/Pagination/Pagination";
import { MovieTable } from "../components/MovieTable";
import { MovieFormModal } from "../components/MovieFormModal";
import { Movie } from "../types";
import { useMovies } from "../queryHooks/useMovieQueries";
import { toast } from "react-toastify";
import {
  AdminPageHeader,
  AdminCard,
  AdminLoading,
  AdminEmptyState,
  AdminSearchInput,
} from "@/components/Admin";
import {
  MOVIES_PER_PAGE_OPTIONS,
  DEFAULT_MOVIES_PER_PAGE,
} from "../constants";
import { Film, Plus } from "lucide-react";

const initialMovie: Movie = {
  title: "",
  description: "",
  release_date: "",
  type: "",
  status: "Đang chiếu",
  studio: "",
  rating: 0,
  img_url: "",
  duration: "",
  quality: "",
  created_at: new Date(),
  updated_at: new Date(),
  slug: "",
  original_title: "",
};

export default function AdminMovies() {
  const [showModal, setShowModal] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [formData, setFormData] = useState<Movie>(initialMovie);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [moviesPerPage, setMoviesPerPage] = useState(DEFAULT_MOVIES_PER_PAGE);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, moviesPerPage]);

  const { movies, pagination, error, loading, isFetching, createMovie, updateMovie, deleteMovie } =
    useMovies({
      page: currentPage,
      limit: moviesPerPage,
      search: debouncedSearch,
    });

  const totalPages = pagination.totalPages;
  const total = pagination.total;

  const handleSave = async (file: File | null) => {
    if (!formData.title || !formData.release_date) {
      toast.error("Vui lòng điền đầy đủ tiêu đề và ngày phát hành");
      return;
    }

    const formDataToSend = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (key === "id" && !value) return;
      if (key === "created_at" || key === "updated_at") return;
      if (key === "img_url" && file) return;
      if (value !== null && value !== undefined) {
        formDataToSend.append(key, String(value));
      }
    });
    if (file) formDataToSend.append("file", file);

    try {
      if (selectedMovie) {
        await updateMovie(selectedMovie.id!, formDataToSend as FormData);
        toast.success("Cập nhật phim thành công!");
      } else {
        await createMovie(formDataToSend as FormData);
        toast.success("Thêm phim mới thành công!");
      }
      handleCloseModal();
    } catch (err) {
      console.error("Lỗi gửi dữ liệu:", err);
      toast.error("Có lỗi xảy ra khi lưu phim!");
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedMovie(null);
    setFormData(initialMovie);
  };

  const handleEdit = (movie: Movie) => {
    setSelectedMovie(movie);
    setFormData(movie);
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("Bạn chắc chắn muốn xóa phim này?")) {
      await deleteMovie(id);
      toast.success("Xóa phim thành công!");
      if (movies.length === 1 && currentPage > 1) {
        setCurrentPage((p) => p - 1);
      }
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: Number(value) });
  };

  if (loading && movies.length === 0) {
    return <AdminLoading message="Đang tải danh sách phim..." />;
  }

  const indexOfFirst = total === 0 ? 0 : (currentPage - 1) * moviesPerPage + 1;
  const indexOfLast = Math.min(currentPage * moviesPerPage, total);
  const isEmpty = total === 0 && !debouncedSearch;
  const isSearchEmpty = total === 0 && !!debouncedSearch;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Quản lý phim"
        description="Thêm, chỉnh sửa và xóa phim trong hệ thống."
        action={
          <Button
            variant="primary"
            onClick={() => {
              setSelectedMovie(null);
              setFormData(initialMovie);
              setShowModal(true);
            }}
          >
            <Plus size={18} className="mr-1.5" />
            Thêm phim
          </Button>
        }
      />

      {error && (
        <AdminCard className="border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </AdminCard>
      )}

      <AdminCard padding="none">
        <div className="border-b border-slate-200/80 p-4 dark:border-slate-800 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <AdminSearchInput
              placeholder="Tìm theo tiêu đề, slug..."
              wrapperClassName="w-full sm:max-w-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div className="flex items-center gap-3">
              <Select
                options={MOVIES_PER_PAGE_OPTIONS.map((n) => ({
                  value: n,
                  label: `${n} / trang`,
                }))}
                value={moviesPerPage}
                onChange={(e) => setMoviesPerPage(Number(e.target.value))}
                className="w-32"
              />
              {total > 0 && (
                <span className="hidden text-sm text-slate-500 dark:text-slate-400 sm:inline">
                  {indexOfFirst}–{indexOfLast} / {total}
                  {isFetching && " · ..."}
                </span>
              )}
            </div>
          </div>
        </div>

        {isEmpty ? (
          <div className="p-6">
            <AdminEmptyState
              title="Chưa có phim nào"
              description="Bấm 'Thêm phim' để tạo phim đầu tiên."
              icon={<Film size={48} strokeWidth={1.5} />}
            />
          </div>
        ) : isSearchEmpty ? (
          <div className="p-6">
            <AdminEmptyState
              title="Không tìm thấy phim"
              description="Thử từ khóa tìm kiếm khác."
              icon={<Film size={48} strokeWidth={1.5} />}
            />
          </div>
        ) : (
          <>
            <div className={`p-2 sm:p-4 ${isFetching ? "opacity-60" : ""}`}>
              <MovieTable movies={movies} onEdit={handleEdit} onDelete={handleDelete} />
            </div>
            <div className="border-t border-slate-200/80 px-4 pb-6 pt-2 dark:border-slate-800">
              <p className="mb-3 text-center text-sm text-slate-500 dark:text-slate-400 sm:text-left">
                Hiển thị {indexOfFirst}–{indexOfLast} trong tổng {total} phim
              </p>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          </>
        )}
      </AdminCard>

      <MovieFormModal
        showModal={showModal}
        selectedMovie={selectedMovie}
        formData={formData}
        onClose={handleCloseModal}
        onSave={handleSave}
        onInputChange={handleInputChange}
        onNumberChange={handleNumberChange}
        error={error}
      />
    </div>
  );
}
