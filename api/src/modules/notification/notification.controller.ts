import {
  Controller,
  Get,
  Put,
  Query,
  Req,
  UseGuards,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { JwtAuthGuard } from '../auth/jwt.guard';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  async list(
    @Req() req: { user: { sub: number } },
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('offset', new DefaultValuePipe(0), ParseIntPipe) offset: number,
  ) {
    const data = await this.notificationService.findForUser(
      req.user.sub,
      limit,
      offset,
    );
    return { success: true, ...data };
  }

  @Get('unread-count')
  async unreadCount(@Req() req: { user: { sub: number } }) {
    const count = await this.notificationService.getUnreadCount(req.user.sub);
    return { success: true, count };
  }

  /** Gọi khi user mở dropdown chuông — badge biến mất ngay */
  @Put('read-all')
  async markAllRead(@Req() req: { user: { sub: number } }) {
    const result = await this.notificationService.markAllAsRead(req.user.sub);
    return { success: true, ...result };
  }
}
