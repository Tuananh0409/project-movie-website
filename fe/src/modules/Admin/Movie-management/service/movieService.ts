import axios from "axios";
import { Movie, PaginatedMoviesResponse } from "../types";

const API_URL = "http://localhost:3000/movie";

export const movieService = {
  getPaginated: async (
    page: number,
    limit: number,
    search?: string
  ): Promise<PaginatedMoviesResponse> => {
    const params: Record<string, string> = {
      page: String(page),
      limit: String(limit),
    };
    if (search?.trim()) {
      params.search = search.trim();
    }
    const res = await axios.get<PaginatedMoviesResponse>(API_URL, { params });
    return res.data;
  },

  /** Lấy toàn bộ (dùng cho module khác nếu cần) */
  getAll: async (): Promise<Movie[]> => {
    const res = await axios.get<Movie[]>(API_URL);
    return res.data;
  },

  create: async (data: FormData | Omit<Movie, "id">): Promise<Movie> => {
    const config =
      data instanceof FormData
        ? { headers: { "Content-Type": "multipart/form-data" } }
        : {};
    const res = await axios.post<Movie>(API_URL, data, config);
    return res.data;
  },

  update: async (id: number, data: FormData): Promise<Movie> => {
    const res = await axios.put<Movie>(`${API_URL}/${id}`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },

  remove: async (id: number): Promise<void> => {
    await axios.delete(`${API_URL}/${id}`);
  },
};
