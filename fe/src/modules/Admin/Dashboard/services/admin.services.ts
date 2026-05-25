import axios from "@/core/axios";

const API_URL = "http://localhost:3000";

export const getAdminStats = async () => {
  const { data } = await axios.get(`${API_URL}/admin/stats`);
  return data;
};

export const getViewsTrend = async () => {
  const { data } = await axios.get(`${API_URL}/admin/views-trend`);
  return data;
};

export const getTopMovies = async () => {
  const { data } = await axios.get(`${API_URL}/admin/top-movies`);
  return data;
};

export const getCategoryDistribution = async () => {
  const { data } = await axios.get(`${API_URL}/admin/category-distribution`);
  return data;
};

export const getRecentActivities = async () => {
  const { data } = await axios.get(`${API_URL}/admin/recent-activities`);
  return data;
};

export const getMovieDetail = async (movieId: number) => {
  const { data } = await axios.get(`${API_URL}/admin/movie/${movieId}`);
  return data;
};
