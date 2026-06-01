import { BadRequestException, Body, Controller, Delete, Get, NotFoundException, Param, Post, Put, Query, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { MovieService } from './movie.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { CreateMovieRatingDto } from './dto/movie-rating.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('movie')
export class MovieController {
  constructor(private readonly movieService: MovieService) { }

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/movies',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `movie-${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
          return cb(new BadRequestException('Chỉ cho phép file ảnh!'), false);
        }
        cb(null, true);
      }
    }),
  )
  // 1. Sử dụng trực tiếp CreateMovieDto để NestJS tự động Validate
  // 2. Sử dụng đúng kiểu dữ liệu cho file
  async create(
    @Body() createMovieDto: CreateMovieDto, 
    @UploadedFile() file: Express.Multer.File
  ) {
    // Nếu có file, gán đường dẫn vào DTO
    if (file) {
      createMovieDto.img_url = `/uploads/movies/${file.filename}`;
    }
    
    // Truyền nguyên DTO đã sạch sẽ vào Service
    return this.movieService.create(createMovieDto);
  }

  // @Post('movieCategory')
  // createByCategory(@Body() dto: CreateMovieDto) {
  //   return this.movieService.createByCategory(dto);
  // }
  // @Get()
  // findAll() {
  //   return this.movieService.findAll();
  // }


  @Get('top-views')
  async getTopViewsDemo(
    @Query('period') period: 'day' | 'week' | 'month' | 'year'
  ) {
    return this.movieService.findMovieByTopView(period);
  }

  @Get('trending')
  getTrendingMovies(
    @Query('period') period?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.movieService.getTrendingMovies(
      period,
      page ? parseInt(page, 10) : undefined,
      limit ? parseInt(limit, 10) : undefined,
    );
  }

  @Get('popular')
  getPopularMovies(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.movieService.getPopularMovies(
      page ? parseInt(page, 10) : undefined,
      limit ? parseInt(limit, 10) : undefined,
    );
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get('movie-detail/:slug')
  async getMovieBySlug(
    @Param('slug') slug: string,
    @Req() req: any
  ) {
    const userId = req.user?.id || null; // có thể null nếu chưa login
    return await this.movieService.findMovieDetailBySlug(slug, userId);
  }


  @Get('watching/:slug')
  async getMovieWatchingData(@Param('slug') slug: string) {
    return await this.movieService.findMovieWatchingData(slug);
  }

  
  @Get('new-comment')
  getMoviesByNewComment(
    @Query('limit') limit?: number
  ) {
    return  this.movieService.getMoviesByNewComment(limit ? +limit : undefined)
  }

  // GET movies — không query: trả full list; có page/limit/search: phân trang (admin)
  @Get()
  async getAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    if (page || limit || search) {
      const pageNum = Math.max(1, parseInt(page || '1', 10) || 1);
      const limitNum = Math.min(1000, Math.max(1, parseInt(limit || '10', 10) || 10));
      return this.movieService.getMoviesPaginated(
        pageNum,
        limitNum,
        search?.trim() || undefined,
      );
    }
    return this.movieService.getAllMoviesWithEpisodesCount();
  }
  
  @Get('banner')
  async moviesBanner() {
    return this.movieService.getMoviesBanner()
  }

  @Get('recently-added-shows')
  getRecentlyAdded(
    @Query('page') page?: string,
    @Query('limit') limit?: string
  ) {
    return this.movieService.getRecentlyAddedShows(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : undefined
    );
  }

  @Get('category/:slug')
  getMoviesByCategory(
  @Param('slug') slug: string,
  @Query('page') page: string,
  @Query('limit') limit: string,
) {
  const pageNum = parseInt(page) || 1;
  const limitNum = parseInt(limit) || 15;
  return this.movieService.getMoviesByCategorySlug(slug, pageNum, limitNum);
  }

  @Get('search')
  async searchMovies(
    @Query('q') keyword: string,
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return this.movieService.searchMovies(keyword, Number(page), Number(limit));
  }


  
  @Get('generate-slugs')
  generateSlugs() {
    return this.movieService.updateAllSlugs();
  }


  @Get('list-episode/:id') async getOne(@Param('id') id: number) { return this.movieService.getMovieWithEpisodes(id); }

  @Put(':id')
  @UseInterceptors(
    FileInterceptor('file', { // 'file' là tên field phía React sẽ gửi lên
      storage: diskStorage({
        destination: './uploads/movies', // Nơi lưu file
        filename: (req, file, cb) => {
          // Tạo tên file độc nhất để tránh trùng: movie-171487...jpg
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `movie-${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        // Chỉ cho phép upload file ảnh
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
          return cb(new Error('Chỉ cho phép file ảnh!'), false);
        }
        cb(null, true);
      }
    }),
  )
  update(
    @Param('id') id: number, 
    @Body() body: any,
    @UploadedFile() file: any // Nhận file tại đây
  ) {
    // Parse DTO từ JSON string trong FormData
    let dto: UpdateMovieDto = body.data 
      ? typeof body.data === 'string' 
        ? JSON.parse(body.data)
        : body.data
      : body;

    // Nếu có file mới được up lên, cập nhật đường dẫn vào dto
    if (file) {
      dto.img_url = `/uploads/movies/${file.filename}`;
    }
    
    return this.movieService.update(id, dto);
  }

  @Put('updatecategory/:id')
  updateByCategory(@Param('id') id: number, @Body() dto: UpdateMovieDto) {
    return this.movieService.updateByCategory(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: number) {
    return this.movieService.remove(id);
  }

  @Get(':id')
  async getMovieById(@Param('id') id: string) {
    const movieId = parseInt(id, 10);

    if (isNaN(movieId)) {
      throw new BadRequestException('Movie id must be a number');
    }

    const movie = await this.movieService.findOne(movieId);

    if (!movie) {
      throw new NotFoundException(`Movie with id ${movieId} not found`);
    }

    return movie;
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/rating')
  async rateMovie(
    @Param('id') id: number,
    @Body() ratingDto: CreateMovieRatingDto,
    @Req() req: any,
  ) {
    const userId = req.user.id;
    return this.movieService.rateMovie(id, userId, ratingDto.rating);
  }
}
