export interface User {
  id: number
  username: string;
  avatar: string;
  isVip: boolean;
}

export interface Episode {
  id: number;
  episode_no: string;
  video_url: string;
  video_url_vip: string;
}

export interface Comment {
  id: number;
  user: User;
  content: string;
  timeAgo: string;
  edited: boolean;
  view?: number;
}