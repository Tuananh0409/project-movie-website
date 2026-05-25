import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { RolesGuard } from '../auth/roles.guard';
import { Movie } from '../../entities/movie.entity';
import { User } from '../../entities/user.entity';
import { Comment } from '../../entities/comment.entity';
import { View } from '../../entities/view.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Movie, User, Comment, View])],
  controllers: [AdminController],
  providers: [AdminService, RolesGuard],
})
export class AdminModule {}
