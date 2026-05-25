import { useQuery } from "@tanstack/react-query";
import {
  getAdminStats,
  getViewsTrend,
  getTopMovies,
  getCategoryDistribution,
  getRecentActivities,
  getMovieDetail,
} from "../services/admin.services";

export const useAdminStats = () => {
  return useQuery({
    queryKey: ["admin-stats"],
    queryFn: getAdminStats,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useViewsTrend = () => {
  return useQuery({
    queryKey: ["views-trend"],
    queryFn: getViewsTrend,
    staleTime: 1000 * 60 * 5,
  });
};

export const useTopMovies = () => {
  return useQuery({
    queryKey: ["top-movies"],
    queryFn: getTopMovies,
    staleTime: 1000 * 60 * 5,
  });
};

export const useCategoryDistribution = () => {
  return useQuery({
    queryKey: ["category-distribution"],
    queryFn: getCategoryDistribution,
    staleTime: 1000 * 60 * 5,
  });
};

export const useRecentActivities = () => {
  return useQuery({
    queryKey: ["recent-activities"],
    queryFn: getRecentActivities,
    staleTime: 1000 * 60 * 5,
  });
};

export const useMovieDetail = (movieId: number) => {
  return useQuery({
    queryKey: ["movie-detail", movieId],
    queryFn: () => getMovieDetail(movieId),
    enabled: !!movieId,
  });
};
