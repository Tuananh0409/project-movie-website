import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
  HttpException,
  HttpStatus,
  Body,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
@Controller('payment/admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class PaymentAdminController {
  constructor(private readonly paymentService: PaymentService) {}

  @Get('orders')
  async listOrders(@Query('status') status?: string) {
    try {
      const orders = await this.paymentService.listOrdersForAdmin(status);
      return { success: true, orders };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Lấy danh sách thất bại';
      throw new HttpException(message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('orders/:id/approve')
  async approve(@Param('id', ParseIntPipe) id: number) {
    try {
      const result = await this.paymentService.adminApproveOrder(id);
      return { success: true, ...result };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Duyệt thất bại';
      throw new HttpException(message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('orders/:id/reject')
  async reject(
    @Param('id', ParseIntPipe) id: number,
    @Body() body?: { reason?: string },
  ) {
    try {
      const result = await this.paymentService.adminRejectOrder(id, body?.reason);
      return { success: true, ...result };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Từ chối thất bại';
      throw new HttpException(message, HttpStatus.BAD_REQUEST);
    }
  }
}
