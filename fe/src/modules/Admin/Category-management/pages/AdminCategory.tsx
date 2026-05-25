import React, { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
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
import { CategoryFormModal } from "../components/CategoryFormModal";
import { MovieCategoryModal } from "../components/MovieCategoryModal";
import {
  categoryAdminService,
  Category,
  MovieListItem,
} from "../services/categoryAdminService";
import {
  CATEGORIES_PAGE_SIZE,
  MOVIES_CATEGORY_PAGE_SIZE,
  MOVIES_CATEGORY_PAGE_OPTIONS,
} from "../constants";
import { FolderOpen, Film, Pencil, Plus, Tags, Trash2 } from "lucide-react";

const API_URL = "http://localhost:3000";

const AdminCategory: React.FC = () => {
  const queryClient = useQueryClient();

  // —— Thể loại ——
  const [categorySearch, setCategorySearch] = useState("");
  const [debouncedCategorySearch, setDebouncedCategorySearch] = useState("");
  const [categoryPage, setCategoryPage] = useState(1);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryPagination, setCategoryPagination] = useState({
    page: 1,
    limit: CATEGORIES_PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [categoryFormName, setCategoryFormName] = useState("");
  const [isEditingCategory, setIsEditingCategory] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  // Toàn bộ thể loại (cho modal gán phim)
  const [allCategories, setAllCategories] = useState<Category[]>([]);

  // —— Phim ——
  const [movieSearch, setMovieSearch] = useState("");
  const [debouncedMovieSearch, setDebouncedMovieSearch] = useState("");
  const [moviePage, setMoviePage] = useState(1);
  const [moviesPerPage, setMoviesPerPage] = useState(MOVIES_CATEGORY_PAGE_SIZE);
  const [movies, setMovies] = useState<MovieListItem[]>([]);
  const [moviePagination, setMoviePagination] = useState({
    page: 1,
    limit: MOVIES_CATEGORY_PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });
  const [moviesLoading, setMoviesLoading] = useState(true);

  // —— Modal gán thể loại phim ——
  const [showMovieCategoryModal, setShowMovieCategoryModal] = useState(false);
  const [movieModalTitle, setMovieModalTitle] = useState("");
  const [editingMovieId, setEditingMovieId] = useState<number | null>(null);
  const [selectedMovieCategories, setSelectedMovieCategories] = useState<number[]>([]);
  const [movieDetailLoading, setMovieDetailLoading] = useState(false);
  const [movieCategorySaving, setMovieCategorySaving] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedCategorySearch(categorySearch), 400);
    return () => clearTimeout(t);
  }, [categorySearch]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedMovieSearch(movieSearch), 400);
    return () => clearTimeout(t);
  }, [movieSearch]);

  useEffect(() => {
    setCategoryPage(1);
  }, [debouncedCategorySearch]);

  useEffect(() => {
    setMoviePage(1);
  }, [debouncedMovieSearch, moviesPerPage]);

  const loadAllCategories = useCallback(async () => {
    try {
      const list = await categoryAdminService.getAllCategories();
      setAllCategories(list);
    } catch {
      // Modal vẫn dùng danh sách trang hiện tại nếu lỗi
    }
  }, []);

  const loadCategories = useCallback(async () => {
    setCategoriesLoading(true);
    try {
      const res = await categoryAdminService.getCategoriesPaginated(
        categoryPage,
        CATEGORIES_PAGE_SIZE,
        debouncedCategorySearch
      );
      setCategories(res.data);
      setCategoryPagination(res.pagination);
    } catch {
      toast.error("Không tải được danh sách thể loại");
    } finally {
      setCategoriesLoading(false);
    }
  }, [categoryPage, debouncedCategorySearch]);

  const loadMovies = useCallback(async () => {
    setMoviesLoading(true);
    try {
      const res = await categoryAdminService.getMoviesPaginated(
        moviePage,
        moviesPerPage,
        debouncedMovieSearch
      );
      setMovies(res.data);
      setMoviePagination(res.pagination);
    } catch {
      toast.error("Không tải được danh sách phim");
    } finally {
      setMoviesLoading(false);
    }
  }, [moviePage, moviesPerPage, debouncedMovieSearch]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadMovies();
  }, [loadMovies]);

  useEffect(() => {
    loadAllCategories();
  }, [loadAllCategories]);

  const openAddCategory = () => {
    setCategoryFormName("");
    setIsEditingCategory(false);
    setEditingCategoryId(null);
    setShowCategoryModal(true);
  };

  const openEditCategory = (cat: Category) => {
    setCategoryFormName(cat.name);
    setIsEditingCategory(true);
    setEditingCategoryId(cat.id);
    setShowCategoryModal(true);
  };

  const handleSaveCategory = async () => {
    if (!categoryFormName.trim()) {
      toast.error("Vui lòng nhập tên thể loại");
      return;
    }
    try {
      if (isEditingCategory && editingCategoryId) {
        await categoryAdminService.updateCategory(editingCategoryId, categoryFormName);
        toast.success("Cập nhật thể loại thành công!");
      } else {
        await categoryAdminService.createCategory(categoryFormName);
        toast.success("Thêm thể loại thành công!");
      }
      setShowCategoryModal(false);
      setCategoryFormName("");
      setIsEditingCategory(false);
      setEditingCategoryId(null);
      await loadCategories();
      await loadAllCategories();
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    } catch {
      toast.error("Lỗi lưu thể loại!");
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (!window.confirm("Bạn chắc chắn muốn xóa thể loại này?")) return;
    try {
      await categoryAdminService.deleteCategory(id);
      toast.success("Xóa thể loại thành công!");
      await loadCategories();
      await loadAllCategories();
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    } catch {
      toast.error("Lỗi xóa thể loại!");
    }
  };

  const handleOpenMovieCategoryModal = async (movie: MovieListItem) => {
    setMovieModalTitle(movie.title);
    setEditingMovieId(movie.id);
    setShowMovieCategoryModal(true);
    setMovieDetailLoading(true);
    try {
      const detail = await categoryAdminService.getMovieWithCategories(movie.id);
      setSelectedMovieCategories(
        detail.movieCategories?.map((mc) => mc.category.id) || []
      );
    } catch {
      toast.error("Không tải được thể loại của phim");
      setShowMovieCategoryModal(false);
    } finally {
      setMovieDetailLoading(false);
    }
  };

  const toggleMovieCategory = (categoryId: number) => {
    setSelectedMovieCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleUpdateMovieCategories = async () => {
    if (!editingMovieId) return;
    setMovieCategorySaving(true);
    try {
      await categoryAdminService.updateMovieCategories(
        editingMovieId,
        selectedMovieCategories
      );
      toast.success("Cập nhật thể loại phim thành công!");
      setShowMovieCategoryModal(false);
      await loadMovies();
    } catch {
      toast.error("Cập nhật thể loại phim thất bại!");
    } finally {
      setMovieCategorySaving(false);
    }
  };

  const modalCategories =
    allCategories.length > 0 ? allCategories : categories;

  return (
    <div className="w-full space-y-6">
      <AdminPageHeader
        title="Quản lý thể loại"
        description="Tạo thể loại và gán cho từng phim — danh sách có phân trang, không cần kéo dài trang."
      />

      {/* Bảng thể loại */}
      <AdminCard>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <FolderOpen className="h-5 w-5 text-indigo-500" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Danh sách thể loại
            </h2>
            <AdminBadge variant="default">{categoryPagination.total} mục</AdminBadge>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <AdminSearchInput
              value={categorySearch}
              onChange={(e) => setCategorySearch(e.target.value)}
              placeholder="Tìm thể loại..."
              className="w-full sm:w-56"
            />
            <Button variant="primary" size="sm" onClick={openAddCategory}>
              <Plus size={14} className="mr-1" />
              Thêm thể loại
            </Button>
          </div>
        </div>

        {categoriesLoading ? (
          <AdminLoading message="Đang tải thể loại..." />
        ) : categories.length === 0 ? (
          <AdminEmptyState
            icon={<FolderOpen size={48} strokeWidth={1.5} />}
            title="Chưa có thể loại"
            description='Bấm "Thêm thể loại" để tạo mục đầu tiên.'
          />
        ) : (
          <>
            <Table headers={["Tên", "Slug", "Thao tác"]}>
              {categories.map((cat) => (
                <TableRow key={cat.id}>
                  <td className="font-medium text-slate-900 dark:text-white">
                    <span className="inline-flex items-center gap-2">
                      <FolderOpen size={14} className="text-indigo-500" />
                      {cat.name}
                    </span>
                  </td>
                  <td className="text-slate-500 dark:text-slate-400">{cat.slug}</td>
                  <td>
                    <div className="flex gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditCategory(cat)}
                        aria-label="Sửa"
                      >
                        <Pencil size={12} />
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDeleteCategory(cat.id)}
                        aria-label="Xóa"
                      >
                        <Trash2 size={12} />
                      </Button>
                    </div>
                  </td>
                </TableRow>
              ))}
            </Table>
            {categoryPagination.totalPages > 1 && (
              <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-700">
                <Pagination
                  currentPage={categoryPagination.page}
                  totalPages={categoryPagination.totalPages}
                  onPageChange={setCategoryPage}
                />
              </div>
            )}
          </>
        )}
      </AdminCard>

      {/* Bảng phim — gán thể loại */}
      <AdminCard>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Film className="h-5 w-5 text-indigo-500" />
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Gán thể loại cho phim
            </h2>
            <AdminBadge variant="default">{moviePagination.total} phim</AdminBadge>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <AdminSearchInput
              value={movieSearch}
              onChange={(e) => setMovieSearch(e.target.value)}
              placeholder="Tìm phim..."
              className="w-full sm:w-56"
            />
            <Select
              value={String(moviesPerPage)}
              onChange={(e) => setMoviesPerPage(Number(e.target.value))}
              options={MOVIES_CATEGORY_PAGE_OPTIONS.map((n) => ({
                value: String(n),
                label: `${n} / trang`,
              }))}
              className="w-full sm:w-32"
            />
          </div>
        </div>

        {moviesLoading ? (
          <AdminLoading message="Đang tải phim..." />
        ) : movies.length === 0 ? (
          <AdminEmptyState
            icon={<Film size={48} strokeWidth={1.5} />}
            title="Không có phim"
            description="Thử đổi từ khóa tìm kiếm hoặc thêm phim ở mục Quản lý phim."
          />
        ) : (
          <>
            <Table headers={["Ảnh", "Tên phim", "Tập", "Thể loại", "Thao tác"]}>
              {movies.map((movie) => (
                <TableRow key={movie.id}>
                  <td className="py-3 pr-2">
                    <img
                      src={`${API_URL}${movie.img_url}`}
                      alt={movie.title}
                      className="h-32 w-[5.5rem] shrink-0 rounded-xl object-cover shadow-sm ring-1 ring-slate-200/80 bg-slate-200 dark:bg-slate-700 dark:ring-slate-700"
                    />
                  </td>
                  <td className="font-medium text-slate-900 dark:text-white line-clamp-2">
                    {movie.title}
                  </td>
                  <td>
                    <AdminBadge variant="info">{movie.episodesCount ?? 0} tập</AdminBadge>
                  </td>
                  <td>
                    <AdminBadge variant="purple">
                      <Tags size={12} className="mr-0.5 inline" />
                      {movie.categoriesCount ?? 0}
                    </AdminBadge>
                  </td>
                  <td>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleOpenMovieCategoryModal(movie)}
                    >
                      Gán thể loại
                    </Button>
                  </td>
                </TableRow>
              ))}
            </Table>
            {moviePagination.totalPages > 1 && (
              <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-700">
                <Pagination
                  currentPage={moviePagination.page}
                  totalPages={moviePagination.totalPages}
                  onPageChange={setMoviePage}
                />
              </div>
            )}
          </>
        )}
      </AdminCard>

      <CategoryFormModal
        isOpen={showCategoryModal}
        isEditing={isEditingCategory}
        name={categoryFormName}
        onClose={() => setShowCategoryModal(false)}
        onChange={setCategoryFormName}
        onSave={handleSaveCategory}
      />

      <MovieCategoryModal
        isOpen={showMovieCategoryModal}
        movieTitle={movieModalTitle}
        categories={modalCategories}
        selectedIds={selectedMovieCategories}
        loading={movieDetailLoading}
        saving={movieCategorySaving}
        onClose={() => setShowMovieCategoryModal(false)}
        onToggle={toggleMovieCategory}
        onSave={handleUpdateMovieCategories}
      />
    </div>
  );
};

export default AdminCategory;
