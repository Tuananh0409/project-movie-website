import {
  Controller,
  Post,
  Get,
  Body,
  Headers,
  HttpCode,
  Logger,
  UnauthorizedException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { SepayWebhookPayload } from './dto/sepay-webhook.dto';
import { isSepayEnabled } from './sepay.config';
import { isValidSepayWebhookAuth } from './sepay-webhook.auth';

@Controller('payment')
export class PaymentSepayWebhookController {
  private readonly logger = new Logger(PaymentSepayWebhookController.name);

  constructor(private readonly paymentService: PaymentService) {}

  /** Mở trên trình duyệt để kiểm tra ngrok — không phải 404 */
  @Get('webhook/sepay')
  webhookPing() {
    return {
      ok: true,
      message:
        'Endpoint SePay sẵn sàng. SePay phải POST tới URL này (không chỉ domain gốc).',
      post_url: '/payment/webhook/sepay',
      alias_post_url: '/hooks/sepay-payment',
    };
  }

  /**
   * Webhook SePay — cấu hình URL công khai HTTPS, ví dụ:
   * POST https://your-domain.com/payment/webhook/sepay
   */
  @Post('webhook/sepay')
  @HttpCode(200)
  async handleSepayWebhook(
    @Headers('authorization') authorization: string | undefined,
    @Body() payload: SepayWebhookPayload,
  ) {
    if (!isSepayEnabled()) {
      throw new ServiceUnavailableException('SePay webhook chưa được bật');
    }

    if (!isValidSepayWebhookAuth(authorization)) {
      throw new UnauthorizedException('SePay API key không hợp lệ');
    }

    const result = await this.paymentService.handleSepayWebhook(payload);
    if (!result.processed) {
      this.logger.warn(
        `SePay #${payload.id}: chưa kích hoạt VIP — ${result.reason}`,
      );
    }

    return { success: true };
  }
}
