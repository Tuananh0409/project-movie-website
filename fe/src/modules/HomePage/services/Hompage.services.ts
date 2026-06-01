import axios from "@/core/axios";

export const getAddRecentlyMovies = async (limit = 6) => {
  const response = await axios.get(`/movie/recently-added-shows?limit=${limit}`);
  return response.data.data;
};

export const getChina3dMovies = async (limit = 6) => {
  const response = await axios.get(`/movie/category/china-3d?limit=${limit}`);
  return response.data.data;
};

export const getAmineMovies = async (limit = 6) => {
  const response = await axios.get(`/movie/category/anime?limit=${limit}`)
  return response.data.data
}

export const getTrendingMovies = async (limit = 6) => {
  const response = await axios.get(`/movie/trending?period=month&limit=${limit}`);
  return response.data.data;
};

export const getPopularMovies = async (limit = 6) => {
  const response = await axios.get(`/movie/popular?limit=${limit}`);
  return response.data.data;
};

export const getNewCommentMovies = async (limit = 5) => {
  const response = await axios.get(`/movie/new-comment?limit=${limit}`)
  return response.data
}

export const getTopViews = async (period: 'day' | 'week' | 'month' | 'year') => {
  const { data } = await axios.get(`/movie/top-views?period=${period}`);
  return data;
};

export const getBannerMovies = async () => {
  const response = await axios.get("/movie/banner");
  return response.data;
};