import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { movieService } from "../service/movieService";
import axios from "axios";

export interface UseMoviesParams {
  page: number;
  limit: number;
  search: string;
}

export const useMovies = ({ page, limit, search }: UseMoviesParams) => {
  const queryClient = useQueryClient();

  const { data, isLoading: loading, error, isFetching } = useQuery({
    queryKey: ["movies", "admin", page, limit, search],
    queryFn: () => movieService.getPaginated(page, limit, search),
    placeholderData: (previous) => previous,
  });

  const createMovie = useMutation({
    mutationFn: (formData: FormData) => movieService.create(formData as FormData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["movies"] });
    },
    onError: (error) => {
      if (axios.isAxiosError(error) && error.response?.status === 400) {
        return "Dữ liệu không hợp lệ. Vui lòng kiểm tra lại các trường.";
      }
      return "Không thể thêm phim mới.";
    },
  });

  const updateMovie = useMutation({
    mutationFn: ({ id, formData }: { id: number; formData: FormData }) =>
      movieService.update(id, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["movies"] });
    },
    onError: (error) => {
      console.error("Lỗi cập nhật:", error);
    },
  });

  const deleteMovie = useMutation({
    mutationFn: (id: number) => movieService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["movies"] });
    },
    onError: (error) => {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return "Phim không tồn tại.";
      }
      return "Không thể xóa phim.";
    },
  });

  return {
    movies: data?.data ?? [],
    pagination: data?.pagination ?? {
      page: 1,
      limit,
      total: 0,
      totalPages: 1,
    },
    loading,
    isFetching,
    error: error ? (typeof error === "string" ? error : error.message) : null,
    createMovie: createMovie.mutateAsync,
    updateMovie: (id: number, formData: FormData) =>
      updateMovie.mutateAsync({ id, formData }),
    deleteMovie: deleteMovie.mutateAsync,
  };
};
