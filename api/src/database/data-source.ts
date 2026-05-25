import { DataSource } from 'typeorm';
import { User } from '../entities/user.entity';
import { View } from '../entities/view.entity';
import { Movie } from '../entities/movie.entity';
import { MovieCategory } from '../entities/movie-category.entity';
import { MovieRating } from '../entities/movie-rating.entity';
import { Follow } from '../entities/follows.entity';
import { Episode } from '../entities/episode.entity';
import { Category } from '../entities/category.entity';
import { Comment } from '../entities/comment.entity';
import { Blog } from '../entities/blog.entity';
import { CommentBlog } from '../entities/commentblog.entity';

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: 'localhost',
  port: 3306,
  username: 'root',
  password: '',
  database: 'webanime',
  entities: [User, View, Movie, MovieCategory, MovieRating, Comment, Follow, Episode, Category, Blog, CommentBlog],
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false,
  logging: false,
});
