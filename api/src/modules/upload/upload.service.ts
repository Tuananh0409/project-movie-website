import { BadRequestException, Injectable } from '@nestjs/common';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';

@Injectable()
export class UploadService {
  private readonly configured: boolean;

  constructor() {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    this.configured = Boolean(cloudName && apiKey && apiSecret);

    if (this.configured) {
      cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
        secure: true,
      });
    }
  }

  isConfigured(): boolean {
    return this.configured;
  }

  async uploadVideo(file: Express.Multer.File): Promise<{
    url: string;
    publicId: string;
    duration?: number;
    bytes?: number;
  }> {
    if (!file?.buffer?.length) {
      throw new BadRequestException('Vui lòng chọn file video');
    }

    if (!this.configured) {
      throw new BadRequestException(
        'Chưa cấu hình Cloudinary. Thêm CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET vào file .env',
      );
    }

    const folder = process.env.CLOUDINARY_VIDEO_FOLDER || 'anime-videos';

    try {
      const result = await new Promise<UploadApiResponse>(
        (resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            {
              resource_type: 'video',
              folder,
              chunk_size: 6_000_000,
            },
            (error, uploadResult) => {
              if (error) reject(error);
              else if (!uploadResult) {
                reject(new Error('Cloudinary không trả kết quả'));
              } else resolve(uploadResult);
            },
          );
          stream.end(file.buffer);
        },
      );

      return {
        url: result.secure_url,
        publicId: result.public_id,
        duration: result.duration,
        bytes: result.bytes,
      };
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Upload video thất bại';
      throw new BadRequestException(message);
    }
  }
}
