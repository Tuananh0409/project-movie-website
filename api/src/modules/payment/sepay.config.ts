/** Bật xác nhận tự động qua webhook SePay (tiền vào TK thật) */
export function isSepayEnabled(): boolean {
  return process.env.SEPAY_ENABLED === 'true';
}

/** API Key cấu hình trên SePay → Webhook → Phương thức xác thực: API Key */
export function getSepayWebhookApiKey(): string {
  return (process.env.SEPAY_WEBHOOK_API_KEY ?? '').trim();
}

/** (Tuỳ chọn) Chỉ xử lý giao dịch vào đúng STK đã liên kết SePay */
export function getSepayExpectedAccountNumber(): string | null {
  const v = (process.env.SEPAY_BANK_ACCOUNT_NUMBER ?? '').trim();
  return v || null;
}

export const ORDER_CODE_IN_TRANSFER_REGEX = /ORD-\d{8}-\d{6}/i;

/** So sánh STK — bỏ khoảng trắng, chỉ giữ chữ số */
export function normalizeBankAccountNumber(value: string): string {
  return value.replace(/\D/g, '');
}
