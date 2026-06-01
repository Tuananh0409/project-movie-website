import { getSepayWebhookApiKey } from './sepay.config';

export function isValidSepayWebhookAuth(
  header: string | undefined,
  expectedKey = getSepayWebhookApiKey(),
): boolean {
  if (!expectedKey || !header?.trim()) {
    return false;
  }
  const h = header.trim();
  if (h === expectedKey) {
    return true;
  }
  const lower = h.toLowerCase();
  const expectedLower = expectedKey.toLowerCase();
  if (lower === `apikey ${expectedLower}`) {
    return true;
  }
  if (lower === `bearer ${expectedLower}`) {
    return true;
  }
  return false;
}
