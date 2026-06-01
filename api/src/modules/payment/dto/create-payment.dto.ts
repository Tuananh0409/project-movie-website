import { IsInt, IsNotEmpty, IsNumber, IsOptional, IsIn, Min } from 'class-validator';

export const PAYMENT_METHODS = ['bank_transfer'] as const;
export type PaymentMethodType = (typeof PAYMENT_METHODS)[number];

export class CreatePaymentDto {
  @IsNumber()
  @IsNotEmpty()
  user_id: number;

  @IsInt()
  @Min(1)
  @IsNotEmpty()
  vip_package_id: number;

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
