export interface Movie {
  id?: number;
  title: string;
  description: string;
  release_date: Date | string;
  type: string;
  status: string;
  studio: string;
  rating: number;
  img_url: string;
  duration: string;
  quality: string;
  created_at: Date | string;
  updated_at: Date | string;
  slug: string;
  original_title: string;
  episodesCount?: number;
}

export interface MoviesPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedMoviesResponse {
  data: Movie[];
  pagination: MoviesPagination;
}
