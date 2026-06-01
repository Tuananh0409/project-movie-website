import { safeApiClient } from "@/services/axiosClient";

export type FollowedMovie = {
  movie_id: number;
  followed_at: string;
  title: string;
  slug: string;
  img_url: string;
  type: string;
  status: string;
  rating: number;
};

const followAPI = {
  getFollowedMovies: async (userId: number): Promise<FollowedMovie[]> => {
    const res = await safeApiClient.get<{
      success: boolean;
      items: FollowedMovie[];
    }>(`/follow/${userId}`);
    const data = (res as { data?: { items?: FollowedMovie[] } })?.data ?? res;
    return (data as { items?: FollowedMovie[] }).items ?? [];
  },

  toggleFollow: async (userId: number, movieId: number) => {
    const res = await safeApiClient.post<{
      message: string;
      status: boolean;
    }>("/follow/toggle", {
      user_id: userId,
      movie_id: movieId,
    });
    const data = (res as { data?: { message?: string; status?: boolean } })?.data ?? res;
    return data as { message: string; status: boolean };
  },
};

export default followAPI;
