/** Thông tin tài khoản nhận chuyển khoản — cập nhật theo TK thật của bạn */
export const BANK_TRANSFER_CONFIG = {
  bankName: "Techcombank",
  bankId: "TCB", // Mã VietQR
  accountNumber: "19035469439010",
  accountName: "NGUYEN DINH TUAN ANH",
  branch: "",
} as const;

/** Đơn pending (CK / mock) hết hạn sau 1 ngày — VNPay sau này dùng ~5–15 phút */
export const PENDING_PAYMENT_EXPIRE_HOURS = 24;

export const PENDING_PAYMENT_EXPIRE_MS =
  PENDING_PAYMENT_EXPIRE_HOURS * 60 * 60 * 1000;

export type PaymentMethod = "mock" | "bank_transfer";

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  mock: "Thanh toán demo (tức thì)",
  bank_transfer: "Chuyển khoản ngân hàng",
};

export type OrderStatusType =
  | "pending"
  | "awaiting_confirmation"
  | "completed"
  | "failed"
  | "cancelled"
  | "expired"
  | "rejected";

/** Trạng thái hiển thị trên UI (có thể khác status DB) */
export type OrderDisplayStatus = OrderStatusType;

export type OrderStatusSource = {
  status: string;
  notes?: string | null;
  is_expired?: boolean;
  is_admin_rejected?: boolean;
  display_status?: string;
};

export function isOrderExpiredOrder(order: OrderStatusSource): boolean {
  if (order.is_expired) return true;
  if (order.display_status === "expired") return true;
  return (
    order.status === "cancelled" &&
    (order.notes?.includes("Hết hạn") ?? false)
  );
}

export function isOrderRejectedByAdmin(order: OrderStatusSource): boolean {
  if (order.is_admin_rejected) return true;
  if (order.display_status === "rejected") return true;
  return (
    order.status === "cancelled" &&
    (order.notes?.includes("Admin từ chối") ?? false)
  );
}

/** Phân loại cancelled → hết hạn / từ chối / hủy khác */
export function getOrderDisplayStatus(order: OrderStatusSource): OrderDisplayStatus {
  if (order.display_status && order.display_status in ORDER_STATUS_CONFIG) {
    return order.display_status as OrderDisplayStatus;
  }
  if (isOrderExpiredOrder(order)) return "expired";
  if (isOrderRejectedByAdmin(order)) return "rejected";
  return (order.status in ORDER_STATUS_CONFIG
    ? order.status
    : "pending") as OrderDisplayStatus;
}

export const ORDER_STATUS_CONFIG: Record<
  OrderDisplayStatus,
  { label: string; hint: string; tone: "amber" | "blue" | "green" | "red" | "slate" }
> = {
  pending: {
    label: "Chờ thanh toán",
    hint: "Hoàn tất chuyển khoản trong 24 giờ và bấm «Đã chuyển khoản» trên trang thanh toán.",
    tone: "amber",
  },
  awaiting_confirmation: {
    label: "Chờ admin duyệt",
    hint: "Đã báo chuyển khoản — admin sẽ kiểm tra và kích hoạt VIP.",
    tone: "blue",
  },
  completed: {
    label: "Hoàn tất",
    hint: "Thanh toán thành công, VIP đã được kích hoạt.",
    tone: "green",
  },
  failed: {
    label: "Thất bại",
    hint: "Giao dịch không thành công. Tạo đơn mới nếu cần.",
    tone: "red",
  },
  cancelled: {
    label: "Đã hủy",
    hint: "Đơn đã hủy. Liên hệ hỗ trợ nếu cần.",
    tone: "slate",
  },
  expired: {
    label: "Hết hạn",
    hint: `Quá ${PENDING_PAYMENT_EXPIRE_HOURS} giờ chưa thanh toán — đơn bị hủy tự động. Tạo đơn mới nếu vẫn muốn VIP.`,
    tone: "slate",
  },
  rejected: {
    label: "Từ chối",
    hint: "Admin từ chối — không khớp chuyển khoản hoặc sai thông tin. Liên hệ hỗ trợ nếu đã CK.",
    tone: "red",
  },
};

export function formatPaymentCountdown(expiresAt: string | Date): string {
  const end = new Date(expiresAt).getTime();
  const diff = end - Date.now();
  if (diff <= 0) return "Đã hết hạn";
  const h = Math.floor(diff / (60 * 60 * 1000));
  const m = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000));
  const s = Math.floor((diff % (60 * 1000)) / 1000);
  if (h > 0) return `Còn ${h}g ${m}p`;
  if (m > 0) return `Còn ${m}p ${s}s`;
  return `Còn ${s}s`;
}

export function isOrderPaymentExpired(
  status: string,
  expiresAt?: string | Date | null,
  isExpiredFlag?: boolean
): boolean {
  if (isExpiredFlag) return true;
  if (status === "expired") return true;
  if (status !== "pending") return false;
  if (!expiresAt) return false;
  return new Date(expiresAt).getTime() <= Date.now();
}

/** URL ảnh QR VietQR — quét bằng app ngân hàng */
export function buildVietQrUrl(
  amount: number,
  transferContent: string,
  accountName = BANK_TRANSFER_CONFIG.accountName
): string {
  const { bankId, accountNumber } = BANK_TRANSFER_CONFIG;
  const params = new URLSearchParams({
    amount: String(Math.round(amount)),
    addInfo: transferContent,
    accountName,
  });
  return `https://img.vietqr.io/image/${bankId}-${accountNumber}-compact2.jpg?${params.toString()}`;
}
