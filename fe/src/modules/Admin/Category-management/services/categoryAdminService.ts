import axios from "axios";

const API_URL = "http://localhost:3000";

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedCategoriesResponse {
  data: Category[];
  pagination: PaginationMeta;
}

export interface MovieListItem {
  id: number;
  title: string;
  img_url: string;
  slug: string;
  episodesCount?: number;
  categoriesCount?: number;
}

export interface PaginatedMoviesResponse {
  data: MovieListItem[];
  pagination: PaginationMeta;
}

export interface MovieWithCategories {
  id: number;
  title: string;
  description?: string;
  movieCategories?: Array<{ category: Category }>;
}

export const categoryAdminService = {
  getAllCategories: async (): Promise<Category[]> => {
    const res = await axios.get(`${API_URL}/category`);
    const data = res.data;
    return Array.isArray(data) ? data : data.data || [];
  },

  getCategoriesPaginated: async (
    page: number,
    limit: number,
    search?: string
  ): Promise<PaginatedCategoriesResponse> => {
    const params: Record<string, string> = {
      page: String(page),
      limit: String(limit),
    };
    if (search?.trim()) params.search = search.trim();
    const res = await axios.get<PaginatedCategoriesResponse>(`${API_URL}/category`, {
      params,
    });
    return res.data;
  },

  createCategory: async (name: string) => {
    const res = await axios.post(`${API_URL}/category`, { name });
    return res.data;
  },

  updateCategory: async (id: number, name: string) => {
    const res = await axios.put(`${API_URL}/category/${id}`, { name });
    return res.data;
  },

  deleteCategory: async (id: number) => {
    const res = await axios.delete(`${API_URL}/category/${id}`);
    return res.data;
  },

  getMoviesPaginated: async (
    page: number,
    limit: number,
    search?: string
  ): Promise<PaginatedMoviesResponse> => {
    const params: Record<string, string> = {
      page: String(page),
      limit: String(limit),
    };
    if (search?.trim()) params.search = search.trim();
    const res = await axios.get<PaginatedMoviesResponse>(`${API_URL}/movie`, { params });
    return res.data;
  },

  getMovieWithCategories: async (movieId: number): Promise<MovieWithCategories> => {
    const res = await axios.get(`${API_URL}/movie/${movieId}`);
    return res.data;
  },

  updateMovieCategories: async (movieId: number, categoryIds: number[]) => {
    const res = await axios.put(`${API_URL}/movie/updatecategory/${movieId}`, {
      categoryIds,
    });
    return res.data;
  },
};
