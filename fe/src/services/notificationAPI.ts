import { safeApiClient } from "@/services/axiosClient";

export type AppNotification = {
  id: number;
  type: string;
  title: string;
  message: string;
  link: string | null;
  movie_id: number | null;
  episode_id: number | null;
  movie_title?: string | null;
  movie_img_url?: string | null;
  is_read: boolean;
  created_at: string;
};

const notificationAPI = {
  list: async (limit = 20, offset = 0) => {
    const res = await safeApiClient.get<{
      success: boolean;
      items: AppNotification[];
      total: number;
    }>(`/notifications?limit=${limit}&offset=${offset}`);
    const data = (res as { data?: { items?: AppNotification[]; total?: number } })
      ?.data ?? res;
    return {
      items: (data as { items?: AppNotification[] }).items ?? [],
      total: (data as { total?: number }).total ?? 0,
    };
  },

  getUnreadCount: async (): Promise<number> => {
    const res = await safeApiClient.get<{ success: boolean; count: number }>(
      "/notifications/unread-count"
    );
    const data = (res as { data?: { count?: number } })?.data ?? res;
    return (data as { count?: number }).count ?? 0;
  },

  markAllAsRead: async (): Promise<number> => {
    const res = await safeApiClient.put<{ success: boolean; updated: number }>(
      "/notifications/read-all"
    );
    const data = (res as { data?: { updated?: number } })?.data ?? res;
    return (data as { updated?: number }).updated ?? 0;
  },
};

export default notificationAPI;
