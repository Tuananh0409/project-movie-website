import { BadRequestException, Injectable } from '@nestjs/common';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';

@Injectable()
export class UploadService {
  private readonly configured: boolean;
  private readonly cloudName?: string;
  private readonly apiKey?: string;
  private readonly apiSecret?: string;

  constructor() {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    this.cloudName = cloudName;
    this.apiKey = apiKey;
    this.apiSecret = apiSecret;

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

  getVideoUploadSignature(): {
    timestamp: number;
    signature: string;
    apiKey: string;
    cloudName: string;
    folder: string;
    uploadUrl: string;
  } {
    if (!this.configured || !this.cloudName || !this.apiKey || !this.apiSecret) {
      throw new BadRequestException(
        'Chưa cấu hình Cloudinary. Thêm CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET vào file .env',
      );
    }

    const folder = process.env.CLOUDINARY_VIDEO_FOLDER || 'anime-videos';
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = cloudinary.utils.api_sign_request(
      { folder, timestamp },
      this.apiSecret,
    );

    return {
      timestamp,
      signature,
      apiKey: this.apiKey,
      cloudName: this.cloudName,
      folder,
      uploadUrl: `https://api.cloudinary.com/v1_1/${this.cloudName}/video/upload`,
    };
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
