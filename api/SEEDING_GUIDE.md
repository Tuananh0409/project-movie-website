# Hướng Dẫn Seed Episode Data

Đã tạo seeding system để thêm dữ liệu episode với video links miễn phí.

## Cài Đặt & Chạy

### 1. Đảm bảo migrations đã chạy

```bash
cd api
npm run migration:run
```

### 2. Chạy seeding script

```bash
npm run seed:episodes
```

## Dữ Liệu được Seed

- **3 Movies** với các ID: 1, 2, 3
- **Mỗi movie** có 3-4 tập (episodes)
- **Mỗi tập** có 2 links:
  - **video_url**: Link thường (public)
  - **video_url_vip**: Link VIP (public nhưng quality khác)

## Video Links Source

Các link video được sử dụng từ các nguồn public miễn phí:

- **Google Cloud**: `commondatastorage.googleapis.com`
- **Archive.org**: `archive.org`
- **Videojs**: `vjs.zencdn.net`
- **W3C**: `media.w3.org`

## Dữ Liệu Mẫu

```json
{
  "movieId": 1,
  "episode_no": 1,
  "title": "Tập 1: Khởi Đầu",
  "video_url": "https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4",
  "video_url_vip": "https://commondatastorage.googleapis.com/gtv-videos-library/sample/BigBuckBunny.mp4"
}
```

## Notes

- Script sẽ **không tạo duplicate** nếu episode đã tồn tại
- Các link video là từ nguồn công cộng, có thể không stable 100%
- Nếu cần thêm movie khác, edit file `src/database/seeds/seed-episodes.ts`

## Troubleshoot

### Lỗi: Cannot find module 'ts-node'

```bash
npm install ts-node --save-dev
```

### Lỗi: Database connection

- Đảm bảo MySQL đang chạy
- Check config trong `src/database/data-source.ts`

### Xem lại dữ liệu đã seed

```sql
SELECT * FROM episode;
```
