import {
  Controller,
  Post,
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

/** Alias URL giống placeholder SePay: /hooks/sepay-payment */
@Controller('hooks')
export class PaymentSepayWebhookAliasController {
  private readonly logger = new Logger(PaymentSepayWebhookAliasController.name);

  constructor(private readonly paymentService: PaymentService) {}

  @Post('sepay-payment')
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
