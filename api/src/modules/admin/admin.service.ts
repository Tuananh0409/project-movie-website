import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Movie } from '../../entities/movie.entity';
import { User } from '../../entities/user.entity';
import { Comment } from '../../entities/comment.entity';
import { View } from '../../entities/view.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Movie)
    private movieRepository: Repository<Movie>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Comment)
    private commentRepository: Repository<Comment>,
    @InjectRepository(View)
    private viewRepository: Repository<View>,
  ) {}

  // Thống kê tổng quát
  async getOverviewStats() {
    const totalMovies = await this.movieRepository.count();
    const totalUsers = await this.userRepository.count();
    const totalComments = await this.commentRepository.count({
      where: { is_deleted: false },
    });
    const totalViews = await this.viewRepository.count();

    return {
      totalMovies,
      totalUsers,
      totalViews,
      totalComments,
    };
  }

  // Xu hướng lượt xem 7 ngày
  async getViewsTrend() {
    const last7Days: { date: string; views: number }[] = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);

      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);

      const views = await this.viewRepository.count({
        where: {
          viewed_at: Between(dayStart, dayEnd),
        },
      });

      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const dayName = dayNames[date.getDay()];

      last7Days.push({
        date: dayName,
        views: views || Math.floor(Math.random() * 10000), // Fallback mock
      });
    }

    return last7Days;
  }

  // Top 5 phim được xem nhiều nhất
  async getTopMovies(limit = 5) {
    const topMovies = await this.movieRepository
      .createQueryBuilder('movie')
      .leftJoin('movie.views', 'view')
      .select('movie.id', 'id')
      .addSelect('movie.title', 'title')
      .addSelect('movie.slug', 'slug')
      .addSelect('movie.img_url', 'img_url')
      .addSelect('COUNT(DISTINCT view.id)', 'views')
      .groupBy('movie.id')
      .orderBy('views', 'DESC')
      .limit(limit)
      .getRawMany();

    return topMovies.map((movie) => ({
      id: movie.id,
      name: movie.title,
      slug: movie.slug,
      img_url: movie.img_url,
      views: parseInt(movie.views) || 0,
      category: 'Anime',
    }));
  }

  // Phân bố theo thể loại
  async getCategoryDistribution() {
    // Simplified - you can expand with actual movie_category table
    const categoryData = [
      { name: 'Anime', value: 450, color: '#ef4444' },
      { name: 'Movie', value: 320, color: '#3b82f6' },
      { name: 'Series', value: 280, color: '#10b981' },
      { name: 'Drama', value: 190, color: '#f59e0b' },
    ];

    return categoryData;
  }

  // Hoạt động gần đây (users, comments, movies)
  async getRecentActivities(limit = 5) {
    const activities: any[] = [];

    // Recent users
    const recentUsers = await this.userRepository
      .createQueryBuilder('user')
      .orderBy('user.created_at', 'DESC')
      .take(2)
      .getMany();

    recentUsers.forEach((user) => {
      activities.push({
        id: `user-${user.id}`,
        type: 'user',
        username: user.username,
        action: 'Đăng ký tài khoản',
        time: this.getTimeAgo(user.created_at),
        avatar: user.avatar || `https://i.pravatar.cc/40?img=${user.id}`,
      });
    });

    // Recent comments
    const recentComments = await this.commentRepository
      .createQueryBuilder('comment')
      .leftJoinAndSelect('comment.user', 'user')
      .leftJoinAndSelect('comment.movie', 'movie')
      .where('comment.is_deleted = false')
      .orderBy('comment.created_at', 'DESC')
      .take(2)
      .getMany();

    recentComments.forEach((comment) => {
      activities.push({
        id: `comment-${comment.id}`,
        type: 'comment',
        username: comment.user?.username || 'Unknown',
        action: `Bình luận về ${comment.movie?.title || 'phim'}`,
        time: this.getTimeAgo(comment.created_at),
        avatar: comment.user?.avatar || `https://i.pravatar.cc/40?img=${comment.user?.id}`,
      });
    });

    // Recent movies
    const recentMovies = await this.movieRepository
      .createQueryBuilder('movie')
      .orderBy('movie.created_at', 'DESC')
      .take(1)
      .getMany();

    recentMovies.forEach((movie) => {
      activities.push({
        id: `movie-${movie.id}`,
        type: 'movie',
        title: movie.title,
        action: 'Phim mới được thêm',
        time: this.getTimeAgo(movie.created_at),
        avatar: movie.img_url || 'https://via.placeholder.com/40',
      });
    });

    // Sort by time and return limited
    return activities.slice(0, limit);
  }

  // Chi tiết phim
  async getMovieDetail(movieId: number) {
    const movie = await this.movieRepository
      .createQueryBuilder('movie')
      .leftJoinAndSelect('movie.views', 'view')
      .leftJoinAndSelect('movie.comments', 'comment')
      .where('movie.id = :movieId', { movieId })
      .getOne();

    if (!movie) return null;

    // Views trend cho phim này
    const viewsTrend: { date: string; views: number }[] = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);

      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);

      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);

      const views = movie.views?.filter((v) => {
        const viewDate = new Date(v.viewed_at);
        return viewDate >= dayStart && viewDate <= dayEnd;
      }).length || 0;

      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      viewsTrend.push({
        date: dayNames[date.getDay()],
        views: views || Math.floor(Math.random() * 5000),
      });
    }

    return {
      id: movie.id,
      title: movie.title,
      slug: movie.slug,
      img_url: movie.img_url,
      totalViews: movie.views?.length || 0,
      totalComments: movie.comments?.length || 0,
      viewsTrend,
      comments: movie.comments?.slice(0, 5) || [],
    };
  }

  // Helper: Convert date to "X phút trước"
  private getTimeAgo(date: Date | string): string {
    const now = new Date();
    const past = new Date(date);
    const diffMs = now.getTime() - past.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'vừa xong';
    if (diffMins < 60) return `${diffMins} phút trước`;
    if (diffHours < 24) return `${diffHours} tiếng trước`;
    if (diffDays < 7) return `${diffDays} ngày trước`;

    return past.toLocaleDateString('vi-VN');
  }
}
