import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Movie } from 'src/entities/movie.entity';
import { Repository } from 'typeorm';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { MovieCategory } from 'src/entities/movie-category.entity';
import { MovieRating } from 'src/entities/movie-rating.entity';
import slugify from 'slugify';
import { Follow } from 'src/entities/follows.entity';
import { User } from 'src/entities/user.entity';
const dayjs = require('dayjs')

type MovieLeaderboardPeriod = 'day' | 'week' | 'month' | 'year';
type MovieLeaderboardScope = MovieLeaderboardPeriod | 'all';

@Injectable()
export class MovieService {
  constructor(
    @InjectRepository(Movie)
    private readonly movieRepository: Repository<Movie>,

    @InjectRepository(MovieCategory)
    private readonly movieCategoryRepository: Repository<MovieCategory>,

    @InjectRepository(Follow)
    private readonly followRepository: Repository<Follow>,

    @InjectRepository(MovieRating)
    private readonly movieRatingRepository: Repository<MovieRating>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}


  private formatTimeAgo(minutes: number): string {
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} minute(s) ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour(s) ago`;
  const days = Math.floor(hours / 24);
  return `${days} day(s) ago`;
}

  private normalizePage(page?: number): number {
    return Math.max(1, page || 1);
  }

  private normalizeLimit(limit?: number, defaultLimit = 6): number {
    return Math.min(100, Math.max(1, limit || defaultLimit));
  }

  private resolveLeaderboardPeriod(period?: string): MovieLeaderboardPeriod {
    if (period === 'day' || period === 'week' || period === 'month' || period === 'year') {
      return period;
    }

    return 'month';
  }

  private getLeaderboardTimeCondition(period: MovieLeaderboardPeriod): string {
    if (period === 'day') return 'view.viewed_at >= NOW() - INTERVAL 1 DAY';
    if (period === 'week') return 'view.viewed_at >= NOW() - INTERVAL 7 DAY';
    if (period === 'month') return 'view.viewed_at >= NOW() - INTERVAL 1 MONTH';
    return 'view.viewed_at >= NOW() - INTERVAL 1 YEAR';
  }

  private formatLeaderboardMovies(rows: any[]) {
    return rows.map((row) => ({
      id: Number(row.id),
      title: row.title,
      img_url: row.img_url,
      slug: row.slug,
      viewsCount: Number(row.viewsCount || 0),
      episodesCount: Number(row.episodesCount || 0),
      commentsCount: Number(row.commentsCount || 0),
    }));
  }

  private async getMoviesLeaderboard(
    scope: MovieLeaderboardScope,
    page?: number,
    limit?: number,
  ) {
    const safePage = this.normalizePage(page);
    const safeLimit = this.normalizeLimit(limit);
    const offset = (safePage - 1) * safeLimit;
    const timeCondition =
      scope === 'all' ? undefined : this.getLeaderboardTimeCondition(scope);

    const leaderboardQuery = this.movieRepository
      .createQueryBuilder('movie')
      .leftJoin('movie.views', 'view', timeCondition)
      .leftJoin('movie.episodes', 'episode')
      .leftJoin('movie.comments', 'comment')
      .select([
        'movie.id AS id',
        'movie.title AS title',
        'movie.img_url AS img_url',
        'movie.slug AS slug',
        'COUNT(DISTINCT view.id) AS viewsCount',
        'COUNT(DISTINCT episode.id) AS episodesCount',
        'COUNT(DISTINCT comment.id) AS commentsCount',
      ])
      .groupBy('movie.id')
      .orderBy('viewsCount', 'DESC')
      .addOrderBy('commentsCount', 'DESC')
      .addOrderBy('movie.id', 'DESC')
      .offset(offset)
      .limit(safeLimit);

    const [movies, totalResult] = await Promise.all([
      leaderboardQuery.getRawMany(),
      this.movieRepository
        .createQueryBuilder('movie')
        .select('COUNT(movie.id)', 'count')
        .getRawOne(),
    ]);

    const total = parseInt(totalResult?.count || '0', 10);

    return {
      data: this.formatLeaderboardMovies(movies),
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.max(1, Math.ceil(total / safeLimit)),
      },
    };
  }

  // lấy thông tin của phim khi ở trang anime detail
 async findMovieDetailBySlug(slug: string, userId?: number) {
  const movie = await this.movieRepository.findOne({
    where: { slug },
    relations: [
      'comments',
      'comments.user',
      'views',
      'movieCategories',
      'movieCategories.category',
    ],
  });

  if (!movie) throw new Error('Movie not found');

  const totalViews = movie.views?.length || 0;
  const totalComments = movie.comments?.length || 0;

  const formattedComments = movie.comments
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map((comment, index) => {
      const now = new Date();
      const created = new Date(comment.created_at);
      const diffMs = now.getTime() - created.getTime();
      const diffMinutes = Math.floor(diffMs / 1000 / 60);

      // Chia view count của movie cho số comment, thêm randomness nhẹ
      const baseView = Math.floor(totalViews / Math.max(movie.comments.length, 1));
      const randomView = Math.floor(Math.random() * (baseView * 0.5));
      const commentView = Math.max(baseView + randomView, 0);

      return {
        id: comment.id,
        edited: comment.edited,
        content: comment.content,
        user: {
          id: comment.user.id,
          username: comment.user.username,
          avatar: comment.user.avatar,
        },
        timeAgo: this.formatTimeAgo(diffMinutes),
        view: commentView,
      };
    });

  const genres = movie.movieCategories.map((mc) => mc.category.name);
  const formattedReleaseDate = dayjs(movie.release_date).format('MMM DD, YYYY');

  // 👉 Check follow (chỉ khi có userId)
  let isFollowed = false;
  let userRating = 0;
  if (userId) {
    const follow = await this.followRepository.findOne({
      where: { user: { id: userId }, movie: { id: movie.id } },
    });
    isFollowed = !!follow;
    
    try {
      userRating = await this.getUserMovieRating(movie.id, userId);
    } catch (error) {
      // Nếu table chưa tồn tại hoặc có lỗi, mặc định rating = 0
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.log('Warning: Could not fetch user rating:', errorMessage);
      userRating = 0;
    }
  }

  return {
    id: movie.id,
    title: movie.title,
    status: movie.status,
    type: movie.type,
    description: movie.description,
    release_date: formattedReleaseDate,
    studio: movie.studio,
    quality: movie.quality,
    duration: movie.duration,
    slug: movie.slug,
    rating: movie.rating,
    original_title: movie.original_title,
    img_url: movie.img_url,
    totalViews,
    totalComments,
    genres,
    comments: formattedComments,
    isFollowed,
    userRating,
  };
}

  
  async findMovieWatchingData(slug: string) {
  const movie = await this.movieRepository.findOne({
    where: { slug },
    relations: ['episodes', 'comments', 'comments.user', 'views'],
  });

  if (!movie) throw new Error('Movie not found');

  const totalViews = movie.views?.length || 0;

  const formattedComments = movie.comments
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map(comment => {
      // Chia view count của movie cho số comment, thêm randomness nhẹ
      const baseView = Math.floor(totalViews / Math.max(movie.comments.length, 1));
      const randomView = Math.floor(Math.random() * (baseView * 0.5));
      const commentView = Math.max(baseView + randomView, 0);

      return {
        id: comment.id,
        edited: comment.edited,
        content: comment.content,
        user: {
          id: comment.user.id,
          username: comment.user.username,
          avatar: comment.user.avatar,
        },
        timeAgo: this.formatTimeAgo(
          Math.floor((Date.now() - new Date(comment.created_at).getTime()) / 60000)
        ),
        view: commentView,
      };
    });

    return {
    id: movie.id,
    episodes: movie.episodes,
    comments: formattedComments,
  
  };
}


  // Top phim theo lượt view (theo ngày, tuần, tháng, năm)
async findMovieByTopView(period: 'day' | 'week' | 'month' | 'year') {
  // Xác định điều kiện thời gian cho JOIN
  let timeCondition = '';
  if (period === 'day') timeCondition = 'view.viewed_at >= NOW() - INTERVAL 1 DAY';
  else if (period === 'week') timeCondition = 'view.viewed_at >= NOW() - INTERVAL 7 DAY';
  else if (period === 'month') timeCondition = 'view.viewed_at >= NOW() - INTERVAL 1 MONTH';
  else if (period === 'year') timeCondition = 'view.viewed_at >= NOW() - INTERVAL 1 YEAR';

  // Build query
  const query = this.movieRepository
    .createQueryBuilder('movie')
    .innerJoin('movie.views', 'view', timeCondition)
    .leftJoin('movie.episodes', 'episode')
    .select([
      'movie.id AS id',
      'movie.title AS title',
      'movie.img_url AS img_url',
      'movie.slug AS slug',
      'COUNT(DISTINCT view.id) AS viewsCount',
      'COUNT(DISTINCT episode.id) AS episodesCount',
    ])
    .groupBy('movie.id')
    .orderBy('viewsCount', 'DESC');

  // Lấy tất cả phim, sẽ random số lượng
  const movies = await query.getRawMany();

  // Random 1-6 phim giống demo
  const maxDisplay = 6;
  const minDisplay = 2;
  const randomCount = Math.min(
    Math.floor(Math.random() * (maxDisplay - minDisplay + 1)) + minDisplay,
    movies.length
  );

  return movies.slice(0, randomCount);
}

  async getTrendingMovies(period?: string, page?: number, limit?: number) {
    return this.getMoviesLeaderboard(
      this.resolveLeaderboardPeriod(period),
      page,
      limit,
    );
  }

  async getPopularMovies(page?: number, limit?: number) {
    return this.getMoviesLeaderboard('all', page, limit);
  }

  // lấy ra phim theo thể loại
  async getMoviesByCategorySlug(slug: string, page = 1, limit: number) {
  const offset = (page - 1) * limit;

  const query = this.movieCategoryRepository
    .createQueryBuilder('mc')
    .leftJoin('mc.category', 'category')
    .innerJoin('mc.movie', 'movie')
    .leftJoin('movie.episodes', 'episode')
    .leftJoin('movie.comments', 'comment')
    .leftJoin('movie.views', 'view')
    .where('category.slug = :slug', { slug })
    .select([
      'movie.id AS id',
      'movie.title AS title',
      'movie.img_url AS img_url',
      'movie.slug AS slug',
      'COUNT(DISTINCT episode.id) AS episodesCount',
      'COUNT(DISTINCT comment.id) AS commentsCount',
      'COUNT(DISTINCT view.id) AS viewsCount',
    ])
    .groupBy('movie.id')
    .orderBy('movie.id', 'ASC')
    .offset(offset)
    .limit(limit);

  const [movies, totalResult] = await Promise.all([
    query.getRawMany(),
    this.movieCategoryRepository
      .createQueryBuilder('mc')
      .leftJoin('mc.category', 'category')
      .innerJoin('mc.movie', 'movie')
      .where('category.slug = :slug', { slug })
      .select('COUNT(DISTINCT movie.id)', 'count')
      .getRawOne(),
  ]);

  const total = parseInt(totalResult?.count || '0', 10);

  return {
    data: movies,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
  }
  
  // Lấy phim theo từ khóa tìm kiếm 
  async searchMovies(keyword: string, page = 1, limit: number) {
    const offset = (page - 1) * limit;
  
    const query = this.movieRepository
      .createQueryBuilder('movie')
      .leftJoin('movie.episodes', 'episode')
      .leftJoin('movie.comments', 'comment')
      .leftJoin('movie.views', 'view')
      .where(
        'movie.title LIKE :keyword',
        { keyword: `%${keyword}%` }
      )
      .select([
        'movie.id AS id',
        'movie.title AS title',
        'movie.img_url AS img_url',
        'movie.slug AS slug',
        'COUNT(DISTINCT episode.id) AS episodesCount',
        'COUNT(DISTINCT comment.id) AS commentsCount',
        'COUNT(DISTINCT view.id) AS viewsCount',
      ])
      .groupBy('movie.id')
      .orderBy('movie.id', 'ASC')
      .offset(offset)
      .limit(limit);
  
    const [movies, totalResult] = await Promise.all([
      query.getRawMany(),
      this.movieRepository
        .createQueryBuilder('movie')
        .where(
          'movie.title LIKE :keyword',
          { keyword: `%${keyword}%` }
        )
        .select('COUNT(DISTINCT movie.id)', 'count')
        .getRawOne(),
    ]);
  
    const total = parseInt(totalResult?.count || '0', 10);
  
    return {
      data: movies,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
  
  
  
  // Lấy ra phim từ những comment mới nhất
  async getMoviesByNewComment(limit?: number) {
  const movies = await this.movieRepository
    .createQueryBuilder('movie')
    .innerJoin('movie.comments', 'comment') 
    .leftJoin('movie.views', 'view')        
    .select([
      'movie.id AS id',
      'movie.title AS title',
      'movie.img_url AS img_url',
      'movie.slug AS slug',
      'COUNT(DISTINCT comment.id) AS commentsCount',
      'MAX(comment.created_at) AS lastCommentDate',
      'COUNT(DISTINCT view.id) AS viewsCount',
    ])
    .groupBy('movie.id')
    .orderBy('lastCommentDate', 'DESC')
    .limit(limit ?? 6)
    .getRawMany();

  return movies;
  }

   async getAllMoviesWithEpisodesCount() {
    return this.movieRepository
      .createQueryBuilder('movie')
      .leftJoinAndSelect('movie.episodes', 'episode')
      .loadRelationCountAndMap('movie.episodesCount', 'movie.episodes')
      .getMany();
  }

  /** Danh sách phim có phân trang (admin) */
  async getMoviesPaginated(page = 1, limit = 10, search?: string) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(1000, Math.max(1, limit));
    const offset = (safePage - 1) * safeLimit;

    const qb = this.movieRepository
      .createQueryBuilder('movie')
      .loadRelationCountAndMap('movie.episodesCount', 'movie.episodes')
      .loadRelationCountAndMap('movie.categoriesCount', 'movie.movieCategories')
      .orderBy('movie.id', 'DESC');

    if (search?.trim()) {
      const keyword = `%${search.trim()}%`;
      qb.andWhere(
        '(movie.title LIKE :keyword OR movie.original_title LIKE :keyword OR movie.slug LIKE :keyword)',
        { keyword },
      );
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

  /**
   * Lấy chi tiết 1 movie + danh sách episodes
   */
  async getMovieWithEpisodes(id: number) {
    const movie = await this.movieRepository.findOne({
      where: { id },
      relations: ['episodes'],
    });

    if (!movie) {
      throw new NotFoundException(`Movie with id ${id} not found`);
    }

    return movie;
  }
  
  async getRecentlyAddedShows(page?: number, limit?: number) {
    const query = this.movieRepository
      .createQueryBuilder('movie')
      .leftJoinAndSelect('movie.episodes', 'episode')
      .leftJoinAndSelect('movie.comments', 'comment')
      // Thêm select cho trường tính thời gian mới nhất, để sắp xếp
      .addSelect(`GREATEST(COALESCE(UNIX_TIMESTAMP(movie.updated_at), 0), UNIX_TIMESTAMP(movie.created_at))`, 'last_activity')
      .orderBy('last_activity', 'DESC');

    if (limit && !isNaN(limit)) {
      query.take(limit);
      if (page && !isNaN(page) && page > 0) {
        query.skip((page - 1) * limit);
      }
    }

    const [movies, total] = await query.getManyAndCount();

    return {
      data: movies.map(movie => ({
        id: movie.id,
        title: movie.title,
        slug: movie.slug,
        img_url: movie.img_url,
        episodesCount: String(movie.episodes?.length || 0),
        commentsCount: String(movie.comments?.length || 0),
        viewsCount: String(movie.views || 0),
        created_at: dayjs(movie.created_at).format('DD/MM/YYYY HH:mm'),
        updated_at: movie.updated_at ? dayjs(movie.updated_at).format('DD/MM/YYYY HH:mm') : null,
      })),
      pagination: {
        page: page || 1,
        limit: limit || total,
        total,
        totalPages: limit ? Math.ceil(total / limit) : 1,
      },
    };
  }


  async create(createMovieDto: CreateMovieDto, imgUrl?: string) { // Nhận thêm imgUrl từ controller
  const { categoryIds, ...movieData } = createMovieDto;

  // B1: Tạo slug
  const slug = slugify(movieData.title, { lower: true, strict: true });

  // B2: Tạo movie
  const movie = this.movieRepository.create({
    ...movieData,
    img_url: imgUrl || movieData.img_url, // Ưu tiên đường dẫn từ file vừa upload
    slug,
    // created_at và updated_at nên để @CreateDateColumn() trong Entity tự lo
    // nhưng nếu bạn muốn set tay thì vẫn giữ nguyên:
    created_at: new Date(),
    updated_at: new Date(),
  });

  const savedMovie = await this.movieRepository.save(movie);

  // B3: Xử lý Category (Nếu có)
  if (categoryIds && categoryIds.length > 0) {
    // Nếu categoryIds gửi từ FormData có thể là chuỗi "1,2,3", hãy convert sang mảng số
    const ids = Array.isArray(categoryIds) ? categoryIds : [categoryIds];
    
    const movieCategories = ids.map((categoryId) =>
      this.movieCategoryRepository.create({
        movie_id: savedMovie.id,
        category_id: Number(categoryId), // Đảm bảo là kiểu Number
      }),
    );
    await this.movieCategoryRepository.save(movieCategories);
  }

  // B4: Trả về kèm quan hệ để Frontend có dữ liệu hiển thị ngay
  return this.movieRepository.findOne({
    where: { id: savedMovie.id },
    relations: ['movieCategories', 'movieCategories.category'],
  });
}


  async updateByCategory(id: number, updateMovieDto: UpdateMovieDto) {
    const { categoryIds, ...movieData } = updateMovieDto;

    // 1. Cập nhật thông tin phim (chỉ update nếu có movieData không rỗng)
    const filteredData = Object.fromEntries(
      Object.entries(movieData).filter(([_, v]) => v !== undefined && v !== null)
    );
    
    if (Object.keys(filteredData).length > 0) {
      await this.movieRepository.update(id, filteredData);
    }

    // 2. Xử lý bảng movie_category
    if (categoryIds && Array.isArray(categoryIds)) {
      // Xoá thể loại cũ
      await this.movieCategoryRepository.delete({ movie_id: id });

      // Tạo bản ghi mới (chỉ nếu có categoryIds)
      if (categoryIds.length > 0) {
        const movieCategories = categoryIds.map((categoryId) =>
          this.movieCategoryRepository.create({
            movie_id: id,
            category_id: categoryId,
          }),
        );
        await this.movieCategoryRepository.save(movieCategories);
      }
    }

    // 3. Trả về movie đã cập nhật (kèm thể loại)
    return this.movieRepository.findOne({
      where: { id },
      relations: ['movieCategories', 'movieCategories.category'],
    });
  }

  // Update slug
  async updateAllSlugs() {
    const movies = await this.movieRepository.find();

    for (const movie of movies) {
      movie.slug = slugify(movie.title, { lower: true });
      await this.movieRepository.save(movie);
    }

    return { message: 'Updated all slugs successfully', count: movies.length };
  }

  async getMoviesBanner() {
    return  this.movieRepository.find({
      where: { isBanner: true },
    });
  }

  findAll() {
    return this.movieRepository.find({
      relations: ['movieCategories', 'movieCategories.category', 'episodes', 'comments'],
      
});

  }

  findOne(id: number) {
    return this.movieRepository.findOne({
      where: { id },
      relations: [
        'movieCategories',
        'movieCategories.category',
        'episodes',
        'comments',
      ],
    });
  }

 async update(id: number, dto: UpdateMovieDto) {
  const { categoryIds, ...movieData } = dto;

  // Lọc chỉ những field cột thực tế
  const allowedFields = ['title', 'description', 'release_date', 'type', 'status', 'studio', 'rating', 'img_url', 'duration', 'quality', 'original_title', 'isBanner', 'banner_img'];
  const updateData = {};
  
  allowedFields.forEach(field => {
    if (field in movieData && movieData[field] !== undefined) {
      updateData[field] = movieData[field];
    }
  });

  // Cập nhật thông tin phim
  if (Object.keys(updateData).length > 0) {
    await this.movieRepository.update(id, updateData);
  }

  // Nếu có categoryIds → xử lý bảng movie_category
  if (categoryIds && categoryIds.length > 0) {
    // Xoá thể loại cũ
    await this.movieCategoryRepository.delete({ movie_id: id });

    // Tạo bản ghi mới
    const movieCategories = categoryIds.map((categoryId) =>
      this.movieCategoryRepository.create({
        movie_id: id,
        category_id: categoryId,
      }),
    );
    await this.movieCategoryRepository.save(movieCategories);
  }

  // Trả về movie đã cập nhật (kèm thể loại)
  return this.movieRepository.findOne({
    where: { id },
    relations: ['movieCategories', 'movieCategories.category'],
  });
}




  remove(id: number) {
    return this.movieRepository.delete(id);
  }

  // ===== RATING METHODS =====
  async rateMovie(movieId: number, userId: number, rating: number) {
    const movie = await this.movieRepository.findOne({ where: { id: movieId } });
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!movie) throw new NotFoundException('Movie not found');
    if (!user) throw new NotFoundException('User not found');

    // Tìm rating cũ của user
    let movieRating = await this.movieRatingRepository.findOne({
      where: { movie: { id: movieId }, user: { id: userId } },
    });

    if (movieRating) {
      // Update rating
      movieRating.rating = rating;
      await this.movieRatingRepository.save(movieRating);
    } else {
      // Tạo rating mới
      movieRating = this.movieRatingRepository.create({
        rating,
        movie,
        user,
      });
      await this.movieRatingRepository.save(movieRating);
    }

    // Cập nhật average rating cho movie
    await this.updateMovieAverageRating(movieId);

    return movieRating;
  }

  // Tính toán và cập nhật average rating
  private async updateMovieAverageRating(movieId: number) {
    const ratings = await this.movieRatingRepository.find({
      where: { movie: { id: movieId } },
    });

    const averageRating = ratings.length > 0
      ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
      : 0;

    await this.movieRepository.update(movieId, { rating: averageRating });
  }

  // Lấy rating của user cho movie
  async getUserMovieRating(movieId: number, userId: number) {
    const rating = await this.movieRatingRepository.findOne({
      where: { movie: { id: movieId }, user: { id: userId } },
    });

    return rating?.rating || 0;
  }
}
