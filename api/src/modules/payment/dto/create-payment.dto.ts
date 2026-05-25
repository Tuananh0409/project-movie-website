import { IsNumber, IsNotEmpty, IsEnum, IsOptional, IsIn } from 'class-validator';
import { VIP_PACKAGES } from '../../user/vip.constants';

export const PAYMENT_METHODS = ['mock', 'bank_transfer'] as const;
export type PaymentMethodType = (typeof PAYMENT_METHODS)[number];

export class CreatePaymentDto {
  @IsNumber()
  @IsNotEmpty()
  user_id: number;

  @IsEnum(VIP_PACKAGES)
  @IsNotEmpty()
  vip_package_days: VIP_PACKAGES;

  @IsOptional()
  @IsIn(PAYMENT_METHODS)
  payment_method?: PaymentMethodType;

  @IsOptional()
  @IsIn(['upgrade', 'renew'])
  vip_action?: 'upgrade' | 'renew';
}

export class VerifyPaymentDto {
  @IsNotEmpty()
  order_code: string;

  @IsNotEmpty()
  transaction_id: string;
}
