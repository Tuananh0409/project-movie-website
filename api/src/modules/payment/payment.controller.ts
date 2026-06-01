import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { CreatePaymentDto } from './dto/create-payment.dto';

@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  /**
   * Tạo payment link cho VIP upgrade
   * POST /payment/create
   */
  @Post('create')
  async createPayment(@Body() dto: CreatePaymentDto) {
    try {
      const result = await this.paymentService.createPayment(dto);
      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Tạo đơn hàng thất bại';
      throw new HttpException(message, HttpStatus.BAD_REQUEST);
    }
  }

  /**
   * Verify payment status (tập giả lập thanh toán)
   * POST /payment/verify
   */
  @Post('verify')
  async verifyPayment(
    @Body() body: { order_code: string; transaction_id: string },
  ) {
    try {
      const result = await this.paymentService.verifyPayment(
        body.order_code,
        body.transaction_id,
      );
      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Xác nhận thanh toán thất bại';
      throw new HttpException(message, HttpStatus.BAD_REQUEST);
    }
  }

  /**
   * Check trạng thái order
   * GET /payment/order-status?order_code=ORD-20260518-123456
   */
  @Get('config')
  getPaymentConfig() {
    return {
      success: true,
      ...this.paymentService.getPaymentPublicConfig(),
    };
  }

  @Get('order-status')
  async checkOrderStatus(@Query('order_code') orderCode: string) {
    try {
      const result = await this.paymentService.checkOrderStatus(orderCode);
      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Lấy trạng thái thất bại';
      throw new HttpException(message, HttpStatus.NOT_FOUND);
    }
  }

  /**
   * Get orders by user
   * GET /payment/user/:userId/orders
   */
  @Get('user/:userId/orders')
  async getOrdersByUser(@Param('userId') userId: number) {
    try {
      const orders = await this.paymentService.getOrdersByUser(userId);
      return { success: true, orders };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Lấy danh sách đơn hàng thất bại';
      throw new HttpException(message, HttpStatus.BAD_REQUEST);
    }
  }
}
