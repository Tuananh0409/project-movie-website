export interface User {
  id: number
  username: string;
  avatar: string;
}

export interface Comment {
  user: User;
  content: string;
  timeAgo: string;
  id: number;
  edited: boolean;
  view?: number;
}