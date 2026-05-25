import {
  BadRequestException,
  Controller,
  ForbiddenException,
  Get,
  HttpException,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Body,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { UserService } from './user.service';
import { VIP_PACKAGES } from './vip.constants';
import { JwtAuthGuard } from '../auth/jwt.guard';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @UseGuards(JwtAuthGuard)
  @Post(':id/avatar')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/avatars',
        filename: (_req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `avatar-${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (_req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
          return cb(new BadRequestException('Chỉ cho phép file ảnh!') as unknown as Error, false);
        }
        cb(null, true);
      },
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async uploadAvatar(
    @Param('id', ParseIntPipe) userId: number,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: { user: { sub: number } },
  ) {
    if (req.user.sub !== userId) {
      throw new ForbiddenException('Không có quyền cập nhật avatar');
    }
    if (!file) {
      throw new BadRequestException('Vui lòng chọn ảnh');
    }
    const avatar = `/uploads/avatars/${file.filename}`;
    const user = await this.userService.update(userId, { avatar });
    return { success: true, avatar: user?.avatar };
  }

  // 👇 Nâng cấp user lên VIP
  @Post(':id/upgrade-vip')
  async upgradeToVip(
    @Param('id', ParseIntPipe) userId: number,
    @Body() body: { package: VIP_PACKAGES },
  ) {
    try {
      if (!Object.values(VIP_PACKAGES).includes(body.package)) {
        throw new HttpException('Gói VIP không hợp lệ', HttpStatus.BAD_REQUEST);
      }
      return await this.userService.upgradeToVip(userId, body.package);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Có lỗi xảy ra';
      throw new HttpException(message, HttpStatus.BAD_REQUEST);
    }
  }

  // 👇 Gia hạn VIP
  @Post(':id/renew-vip')
  async renewVip(
    @Param('id', ParseIntPipe) userId: number,
    @Body() body: { package: VIP_PACKAGES },
  ) {
    try {
      if (!Object.values(VIP_PACKAGES).includes(body.package)) {
        throw new HttpException('Gói VIP không hợp lệ', HttpStatus.BAD_REQUEST);
      }
      return await this.userService.renewVip(userId, body.package);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Có lỗi xảy ra';
      throw new HttpException(message, HttpStatus.BAD_REQUEST);
    }
  }

  // 👇 Kiểm tra trạng thái VIP
  @Get(':id/vip-status')
  async checkVipStatus(@Param('id', ParseIntPipe) userId: number) {
    try {
      const status = await this.userService.checkVipStatus(userId);
      return status;
    } catch (error) {
      // Return default VIP status instead of 404
      return {
        userId,
        isVip: false,
        isVipActive: false,
        vipExpiryDate: null,
        daysRemaining: 0,
      };
    }
  }

  // 👇 Hủy VIP
  @Post(':id/cancel-vip')
  async cancelVip(@Param('id', ParseIntPipe) userId: number) {
    try {
      return await this.userService.cancelVip(userId);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Có lỗi xảy ra';
      throw new HttpException(message, HttpStatus.BAD_REQUEST);
    }
  }
}
