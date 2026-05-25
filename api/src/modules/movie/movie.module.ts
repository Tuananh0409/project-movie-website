import { Module } from '@nestjs/common';
import { MovieService } from './movie.service';
import { MovieController } from './movie.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Movie } from 'src/entities/movie.entity';
import { MovieCategory } from 'src/entities/movie-category.entity';
import { Follow } from 'src/entities/follows.entity';
import { MovieRating } from 'src/entities/movie-rating.entity';
import { User } from 'src/entities/user.entity';

@Module({
  controllers: [MovieController],
  providers: [MovieService],
  imports: [TypeOrmModule.forFeature([Movie, MovieCategory, Follow, MovieRating, User])]
})
export class MovieModule {}
