/// <reference types="node" />
import { AppDataSource } from '../data-source';
import { Episode } from 'src/entities/episode.entity';
import { Movie } from 'src/entities/movie.entity';

/**
 * Seed episodes data
 * Các link mp4 public từ archive.org và nguồn công cộng
 */
const episodeData = [
  {
    movieId: 1,
    episodes: [
      {
        episode_no: 1,
        title: 'Tập 1: Khởi Đầu',
        video_url: 'https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4',
        video_url_vip: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/BigBuckBunny.mp4',
      },
      {
        episode_no: 2,
        title: 'Tập 2: Phát Triển',
        video_url: 'https://vjs.zencdn.net/v/oceans.mp4',
        video_url_vip: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ElephantsDream.mp4',
      },
      {
        episode_no: 3,
        title: 'Tập 3: Cao Trào',
        video_url: 'https://media.w3.org/2010/05/sintel/trailer.mp4',
        video_url_vip: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ForBiggerBlazes.mp4',
      },
      {
        episode_no: 4,
        title: 'Tập 4: Kết Thúc',
        video_url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ForBiggerEscapes.mp4',
        video_url_vip: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ForBiggerJoyrides.mp4',
      },
    ],
  },
  {
    movieId: 2,
    episodes: [
      {
        episode_no: 1,
        title: 'Tập 1: Bắt Đầu Cuộc Phiêu Lưu',
        video_url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/BigBuckBunny.mp4',
        video_url_vip: 'https://vjs.zencdn.net/v/oceans.mp4',
      },
      {
        episode_no: 2,
        title: 'Tập 2: Thử Thách Mới',
        video_url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ElephantsDream.mp4',
        video_url_vip: 'https://media.w3.org/2010/05/sintel/trailer.mp4',
      },
      {
        episode_no: 3,
        title: 'Tập 3: Nước Sâu',
        video_url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ForBiggerBlazes.mp4',
        video_url_vip: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ForBiggerEscapes.mp4',
      },
      {
        episode_no: 4,
        title: 'Tập 4: Kỷ Nguyên Mới',
        video_url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ForBiggerJoyrides.mp4',
        video_url_vip: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ForBiggerBlazes.mp4',
      },
    ],
  },
  {
    movieId: 3,
    episodes: [
      {
        episode_no: 1,
        title: 'Tập 1: Lời Gọi',
        video_url: 'https://vjs.zencdn.net/v/oceans.mp4',
        video_url_vip: 'https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4',
      },
      {
        episode_no: 2,
        title: 'Tập 2: Sứ Mệnh',
        video_url: 'https://media.w3.org/2010/05/sintel/trailer.mp4',
        video_url_vip: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/BigBuckBunny.mp4',
      },
      {
        episode_no: 3,
        title: 'Tập 3: Giải Cứu',
        video_url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ForBiggerEscapes.mp4',
        video_url_vip: 'https://vjs.zencdn.net/v/oceans.mp4',
      },
    ],
  },
];

export async function seedEpisodes() {
  const connection = AppDataSource;

  if (!connection.isInitialized) {
    await connection.initialize();
  }

  const episodeRepository = connection.getRepository(Episode);

  for (const movieData of episodeData) {
    for (const ep of movieData.episodes) {
      // Check if episode already exists using query builder
      const existingEpisode = await episodeRepository
        .createQueryBuilder('episode')
        .innerJoinAndSelect('episode.movie', 'movie')
        .where('movie.id = :movieId', { movieId: movieData.movieId })
        .andWhere('episode.episode_no = :episodeNo', { episodeNo: ep.episode_no })
        .getOne();

      if (!existingEpisode) {
        const episode = episodeRepository.create({
          episode_no: ep.episode_no,
          title: ep.title,
          video_url: ep.video_url,
          video_url_vip: ep.video_url_vip,
          movie: { id: movieData.movieId } as Movie,
        });

        await episodeRepository.save(episode);
        console.log(`✅ Created episode ${ep.episode_no} for movie ${movieData.movieId}`);
      } else {
        console.log(`⚠️  Episode ${ep.episode_no} already exists for movie ${movieData.movieId}`);
      }
    }
  }

  console.log('✨ Seeding episodes completed!');
}

// Run seeding
seedEpisodes()
  .then(() => {
    console.log('Done');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error seeding:', error);
    process.exit(1);
  });
