import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { View } from './entities/view.entity';
import { Movie } from './entities/movie.entity';
import { MovieCategory } from './entities/movie-category.entity';
import { MovieRating } from './entities/movie-rating.entity';
import { Follow } from './entities/follows.entity';
import { Episode } from './entities/episode.entity';
import { Category } from './entities/category.entity';
import { Comment } from './entities/comment.entity';
import { UserModule } from './modules/user/user.module';
import { ViewModule } from './modules/view/view.module';
import { EpisodeModule } from './modules/episode/episode.module';
import { MovieModule } from './modules/movie/movie.module';
import { CategoryModule } from './modules/category/category.module';
import { MovieCategoryModule } from './modules/movie-category/movie-category.module';
import { AuthModule } from './modules/auth/auth.module';
import { FollowModule } from './modules/follow/follow.module';
import { CommentModule } from './modules/comment/comment.module';
import { Blog } from './entities/blog.entity';
import { CommentBlog } from './entities/commentblog.entity';
import { Order } from './entities/order.entity';
import { VipPackage } from './entities/vip-package.entity';
import { Notification } from './entities/notification.entity';
import { PaymentModule } from './modules/payment/payment.module';
import { VipPackageModule } from './modules/vip-package/vip-package.module';
import { NotificationModule } from './modules/notification/notification.module';
import { AdminModule } from './modules/admin/admin.module';
import { UploadModule } from './modules/upload/upload.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 3306),
      username: process.env.DB_USERNAME || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'webanime',
      entities: [User, View, Movie, MovieCategory, MovieRating, Comment, Follow, Episode, Category, Blog, CommentBlog, Order, VipPackage, Notification],
      synchronize: true, 
    }),
    UserModule,
    ViewModule,
    EpisodeModule,
    MovieModule,
    CategoryModule,
    MovieCategoryModule,
    AuthModule,
    FollowModule,
    CommentModule,
    VipPackageModule,
    NotificationModule,
    PaymentModule,
    AdminModule,
    UploadModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
