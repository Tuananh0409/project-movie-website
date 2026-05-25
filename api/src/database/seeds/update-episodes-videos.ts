/// <reference types="node" />
import { AppDataSource } from '../data-source';
import { Episode } from 'src/entities/episode.entity';

/**
 * Update tất cả episodes với video links mp4 (đã test phát được)
 * Các links từ Blender Projects, W3Schools, và Google Cloud (công cộng & ổn định)
 */
const videoLinks = [
  {
    id: 1,
    video_url: 'https://www.w3schools.com/html/mov_bbb.mp4',
    video_url_vip: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/BigBuckBunny.mp4',
  },
  {
    id: 2,
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ElephantsDream.mp4',
    video_url_vip: 'https://www.w3schools.com/html/mov_bbb.mp4',
  },
  {
    id: 3,
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ForBiggerBlazes.mp4',
    video_url_vip: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ForBiggerEscapes.mp4',
  },
  {
    id: 4,
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ForBiggerJoyrides.mp4',
    video_url_vip: 'https://www.w3schools.com/html/mov_bbb.mp4',
  },
  {
    id: 5,
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/BigBuckBunny.mp4',
    video_url_vip: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ElephantsDream.mp4',
  },
  {
    id: 6,
    video_url: 'https://www.w3schools.com/html/mov_bbb.mp4',
    video_url_vip: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ForBiggerBlazes.mp4',
  },
  {
    id: 7,
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ForBiggerEscapes.mp4',
    video_url_vip: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ForBiggerJoyrides.mp4',
  },
  {
    id: 8,
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ForBiggerJoyrides.mp4',
    video_url_vip: 'https://www.w3schools.com/html/mov_bbb.mp4',
  },
  {
    id: 9,
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/BigBuckBunny.mp4',
    video_url_vip: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ElephantsDream.mp4',
  },
  {
    id: 10,
    video_url: 'https://www.w3schools.com/html/mov_bbb.mp4',
    video_url_vip: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ForBiggerBlazes.mp4',
  },
];

export async function updateEpisodesWithVideos() {
  const connection = AppDataSource;

  if (!connection.isInitialized) {
    await connection.initialize();
  }

  const episodeRepository = connection.getRepository(Episode);

  // Lấy tất cả episodes
  const allEpisodes = await episodeRepository.find({
    order: {
      id: 'ASC',
    },
  });

  console.log(`📺 Found ${allEpisodes.length} episodes. Starting update...`);

  let updated = 0;
  for (const episode of allEpisodes) {
    // Lấy video links tương ứng hoặc lặp lại nếu vượt quá
    const videoIndex = (episode.id - 1) % videoLinks.length;
    const links = videoLinks[videoIndex];

    // Update episode
    await episodeRepository.update(episode.id, {
      video_url: links.video_url,
      video_url_vip: links.video_url_vip,
    });

    updated++;
    console.log(
      `✅ Updated episode ${episode.id} (${episode.title || `Ep ${episode.episode_no}`})`
    );
  }

  console.log(`\n✨ Successfully updated ${updated} episodes!`);
}

// Run update
updateEpisodesWithVideos()
  .then(() => {
    console.log('Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error updating episodes:', error);
    process.exit(1);
  });
