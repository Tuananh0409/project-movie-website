// Mock data cho Admin Dashboard

export const overviewStats = {
  totalMovies: 1240,
  totalUsers: 5680,
  totalViews: 2548320,
  totalComments: 8940,
};

export const viewsData = [
  { date: "Mon", views: 2400 },
  { date: "Tue", views: 1398 },
  { date: "Wed", views: 9800 },
  { date: "Thu", views: 3908 },
  { date: "Fri", views: 4800 },
  { date: "Sat", views: 3800 },
  { date: "Sun", views: 4300 },
];

export const topMoviesData = [
  { name: "One Piece", views: 12500, category: "Anime" },
  { name: "Naruto Shippuden", views: 9800, category: "Anime" },
  { name: "Attack on Titan", views: 8900, category: "Anime" },
  { name: "Demon Slayer", views: 8200, category: "Anime" },
  { name: "My Hero Academia", views: 7600, category: "Anime" },
];

export const categoryDistribution = [
  { name: "Anime", value: 450, color: "#ef4444" },
  { name: "Movie", value: 320, color: "#3b82f6" },
  { name: "Series", value: 280, color: "#10b981" },
  { name: "Drama", value: 190, color: "#f59e0b" },
];

export const recentActivities = [
  {
    id: 1,
    type: "user",
    username: "Nguyễn Văn A",
    action: "Đăng ký tài khoản",
    time: "5 phút trước",
    avatar: "https://i.pravatar.cc/40?img=1",
  },
  {
    id: 2,
    type: "comment",
    username: "Trần Thị B",
    action: "Bình luận về One Piece",
    time: "15 phút trước",
    avatar: "https://i.pravatar.cc/40?img=2",
  },
  {
    id: 3,
    type: "movie",
    title: "Jujutsu Kaisen Season 2",
    action: "Phim mới được thêm",
    time: "1 tiếng trước",
    avatar: "https://via.placeholder.com/40",
  },
  {
    id: 4,
    type: "user",
    username: "Phạm Văn C",
    action: "Đăng ký tài khoản",
    time: "2 tiếng trước",
    avatar: "https://i.pravatar.cc/40?img=3",
  },
  {
    id: 5,
    type: "comment",
    username: "Lý Thị D",
    action: "Bình luận về Naruto",
    time: "3 tiếng trước",
    avatar: "https://i.pravatar.cc/40?img=4",
  },
];
