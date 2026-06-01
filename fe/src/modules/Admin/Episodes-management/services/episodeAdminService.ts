import axios from "axios";

const API_URL = "http://localhost:3000";

export interface Episode {
  id: number;
  episode_no: number;
  title?: string | null;
  video_url: string;
  video_url_vip?: string | null;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedEpisodesResponse {
  data: Episode[];
  pagination: PaginationMeta;
}

export interface MoviePickerItem {
  id: number;
  title: string;
  slug?: string;
  episodesCount?: number;
}

export interface PaginatedMoviesResponse {
  data: MoviePickerItem[];
  pagination: PaginationMeta;
}

export const episodeAdminService = {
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

  getMovieSummary: async (movieId: number) => {
    const res = await axios.get(`${API_URL}/movie/list-episode/${movieId}`);
    return res.data as { id: number; title: string; description?: string; episodes?: Episode[] };
  },

  getEpisodesPaginated: async (
    movieId: number,
    page: number,
    limit: number,
    search?: string
  ): Promise<PaginatedEpisodesResponse> => {
    const params: Record<string, string> = {
      page: String(page),
      limit: String(limit),
    };
    if (search?.trim()) params.search = search.trim();
    const res = await axios.get<PaginatedEpisodesResponse>(
      `${API_URL}/episodes/movie/${movieId}`,
      { params }
    );
    return res.data;
  },

  createEpisode: async (payload: {
    movie_id: number;
    episode_no: number;
    title?: string;
    video_url?: string;
    video_url_vip?: string;
  }) => {
    const res = await axios.post(`${API_URL}/episodes`, payload);
    return res.data;
  },

  updateEpisode: async (
    id: number,
    payload: {
      movie_id: number;
      episode_no: number;
      title?: string;
      video_url?: string;
      video_url_vip?: string;
    }
  ) => {
    const res = await axios.put(`${API_URL}/episodes/${id}`, payload);
    return res.data;
  },

  deleteEpisode: async (movieId: number, episodeNo: number) => {
    const res = await axios.delete(`${API_URL}/episodes/${movieId}/${episodeNo}`);
    return res.data;
  },
};
