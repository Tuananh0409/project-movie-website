import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Notification,
  NOTIFICATION_TYPES,
} from '../../entities/notification.entity';
import { Follow } from '../../entities/follows.entity';
import { Movie } from '../../entities/movie.entity';
import { Episode } from '../../entities/episode.entity';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,
    @InjectRepository(Follow)
    private readonly followRepo: Repository<Follow>,
    @InjectRepository(Movie)
    private readonly movieRepo: Repository<Movie>,
    @InjectRepository(Episode)
    private readonly episodeRepo: Repository<Episode>,
  ) {}

  /** Gọi sau khi admin/user tạo tập mới */
  async notifyNewEpisode(movieId: number, episodeId: number): Promise<number> {
    const movie = await this.movieRepo.findOne({ where: { id: movieId } });
    const episode = await this.episodeRepo.findOne({
      where: { id: episodeId },
    });
    if (!movie || !episode) return 0;

    const followers = await this.followRepo.find({
      where: { movie_id: movieId },
      select: ['user_id'],
    });
    if (followers.length === 0) return 0;

    const episodeLabel = episode.title?.trim()
      ? `Tập ${episode.episode_no}: ${episode.title}`
      : `Tập ${episode.episode_no}`;
    const link = `/movie-watching/${movie.slug}`;

    const rows = followers.map((f) =>
      this.notificationRepo.create({
        user_id: f.user_id,
        type: NOTIFICATION_TYPES.NEW_EPISODE,
        title: 'Tập mới',
        message: `${movie.title} vừa có ${episodeLabel}`,
        link,
        movie_id: movieId,
        episode_id: episodeId,
        is_read: false,
      }),
    );

    await this.notificationRepo.save(rows);
    return rows.length;
  }

  async findForUser(userId: number, limit = 20, offset = 0) {
    const [items, total] = await this.notificationRepo.findAndCount({
      where: { user_id: userId },
      relations: ['movie'],
      order: { created_at: 'DESC' },
      take: Math.min(50, Math.max(1, limit)),
      skip: Math.max(0, offset),
    });

    return {
      items: items.map((n) => this.mapNotification(n)),
      total,
    };
  }

  async getUnreadCount(userId: number): Promise<number> {
    return this.notificationRepo.count({
      where: { user_id: userId, is_read: false },
    });
  }

  /** Mở dropdown chuông — đánh dấu tất cả đã đọc (giống Facebook) */
  async markAllAsRead(userId: number): Promise<{ updated: number }> {
    const result = await this.notificationRepo.update(
      { user_id: userId, is_read: false },
      { is_read: true, read_at: new Date() },
    );
    return { updated: result.affected ?? 0 };
  }

  private mapNotification(n: Notification) {
    return {
      id: n.id,
      type: n.type,
      title: n.title,
      message: n.message,
      link: n.link,
      movie_id: n.movie_id,
      episode_id: n.episode_id,
      movie_title: n.movie?.title ?? null,
      movie_img_url: n.movie?.img_url ?? null,
      is_read: n.is_read,
      created_at: n.created_at,
    };
  }
}
