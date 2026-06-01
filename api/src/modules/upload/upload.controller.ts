import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UploadService } from './upload.service';

const MAX_VIDEO_MB = Number(process.env.UPLOAD_VIDEO_MAX_MB || 200);

@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post('video-signature')
  getVideoUploadSignature() {
    return {
      success: true,
      ...this.uploadService.getVideoUploadSignature(),
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post('video')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: MAX_VIDEO_MB * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        const ok =
          file.mimetype.startsWith('video/') ||
          /\.(mp4|webm|mov|mkv)$/i.test(file.originalname);
        if (!ok) {
          return cb(
            new BadRequestException(
              'Chỉ chấp nhận file video (mp4, webm, mov…)',
            ) as unknown as Error,
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  async uploadVideo(@UploadedFile() file: Express.Multer.File) {
    const result = await this.uploadService.uploadVideo(file);
    return {
      success: true,
      videoUrl: result.url,
      publicId: result.publicId,
      duration: result.duration,
      bytes: result.bytes,
    };
  }
}
