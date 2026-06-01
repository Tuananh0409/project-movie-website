import { useQuery } from "@tanstack/react-query";
import {
  getAddRecentlyMovies,
  getBannerMovies,
  getNewCommentMovies,
  getPopularMovies,
  getTopViews,
  getTrendingMovies,
} from "../services/Hompage.services";

export interface MovieTopView {
  id: number;
  title: string;
  slug: string;
  img_url: string;
  viewsCount: number;
  episodesCount?: number; 
}


export const useAddRecentlyMovies = () => {
  return useQuery({
    queryKey: ["live-action-movies"],
    queryFn: () => getAddRecentlyMovies(),
  });
};

export const usePopularMovies = () => {
  return useQuery({
    queryKey: ["popular-movies"],
    queryFn: () => getPopularMovies(),
  });
};

export const useTrendingMovies = () => {
  return useQuery({
    queryKey: ["trending-movies"],
    queryFn: () => getTrendingMovies(),
  });
};

export const useNewCommentMovies = () => {
  return useQuery({
    queryKey: ["new-comment-movie"],
    queryFn: () => getNewCommentMovies()
  })
}

export const useTopViews = (period: 'day' | 'week' | 'month' | 'year') => {
  return useQuery<MovieTopView[]>({
    queryKey: ['topViews', period],
    queryFn: () => getTopViews(period),
    staleTime: 1000 * 60,
    placeholderData: (prev?: MovieTopView[]) => prev ?? [], 
  });
};

export const useBannerMovies = () => {
  return useQuery({
    queryKey: ['banner-movies'],
    queryFn: () => getBannerMovies()
  })
}

