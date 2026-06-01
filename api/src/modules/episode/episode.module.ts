import { Module } from '@nestjs/common';
import { EpisodeService } from './episode.service';
import { EpisodeController } from './episode.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Episode } from 'src/entities/episode.entity';
import { Movie } from 'src/entities/movie.entity';
import { NotificationModule } from '../notification/notification.module';

@Module({
  controllers: [EpisodeController],
  providers: [EpisodeService],
  imports: [
    TypeOrmModule.forFeature([Episode, Movie]),
    NotificationModule,
  ],
})
export class EpisodeModule {}
