import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Episode } from 'src/entities/episode.entity';
import { Repository } from 'typeorm';
import { CreateEpisodeDto } from './dto/create-repository.dto';
import { Movie } from 'src/entities/movie.entity';

@Injectable()
export class EpisodeService {
  constructor(
    @InjectRepository(Episode)
    private readonly episodeRepository: Repository<Episode>,
    @InjectRepository(Movie)
    private readonly movieRepository: Repository<Movie>
  ) {}

  async create(dto: CreateEpisodeDto) {
    const episode = this.episodeRepository.create({
      episode_no: dto.episode_no,
      title: dto.title,
      video_url: dto.video_url,
      video_url_vip: dto.video_url_vip,
      movie: { id: dto.movie_id } as Movie,
    });
    await this.movieRepository.update(dto.movie_id, { updated_at: new Date() });
    
    return await this.episodeRepository.save(episode);
  }

  async update(id: number, dto: CreateEpisodeDto) {
    const episode = await this.episodeRepository.findOne({ where: { id } });
    if (!episode) {
      throw new NotFoundException(`Episode with id ${id} not found`);
    }

    await this.episodeRepository.update(id, {
      episode_no: dto.episode_no,
      title: dto.title,
      video_url: dto.video_url,
      video_url_vip: dto.video_url_vip,
      movie: { id: dto.movie_id } as Movie,
    });

    return {
      message: `Đã update thành công tập phim có id: ${id}`,
    };
  }

  async findAll() {
    return await this.episodeRepository.findAndCount({
      relations: ['movie'],
    });
  }

  async findByMovieId(movie_id: number) {
    return await this.episodeRepository.find({
      where: { movie: { id: movie_id } },
      order: {
        episode_no: 'ASC',
      },
      relations: ['movie'],
    });
  }

  async findByMovieIdPaginated(
    movieId: number,
    page = 1,
    limit = 15,
    search?: string,
  ) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const offset = (safePage - 1) * safeLimit;

    const qb = this.episodeRepository
      .createQueryBuilder('episode')
      .leftJoin('episode.movie', 'movie')
      .where('movie.id = :movieId', { movieId })
      .orderBy('episode.episode_no', 'ASC');

    if (search?.trim()) {
      const keyword = `%${search.trim()}%`;
      const episodeNo = parseInt(search.trim(), 10);
      if (!isNaN(episodeNo)) {
        qb.andWhere(
          '(episode.title LIKE :keyword OR episode.episode_no = :episodeNo)',
          { keyword, episodeNo },
        );
      } else {
        qb.andWhere('episode.title LIKE :keyword', { keyword });
      }
    }

    const [data, total] = await qb.skip(offset).take(safeLimit).getManyAndCount();

    return {
      data,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.max(1, Math.ceil(total / safeLimit)),
      },
    };
  }

  async removeEpisodeNoByIdMovie(movieId: number, episode_no: number) {
    const episode = await this.episodeRepository.findOne({
      where: {
        movie: { id: movieId },
        episode_no: episode_no,
      },
      relations: ['movie'],
    });

    if (!episode) {
      throw new NotFoundException('Episode not found');
    }

    await this.episodeRepository.remove(episode);
    return { message: 'Episode deleted successfully' };
  }
}
