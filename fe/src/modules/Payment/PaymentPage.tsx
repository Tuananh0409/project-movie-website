import { useEffect, useRef, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { Building2, Check, Copy, Zap } from "lucide-react";
import { RootState } from "@/modules/Auth/store/store";
import paymentAPI from "@/services/paymentAPI";
import { VIP_PACKAGE_INFO } from "@/constants/vip.constants";
import {
  BANK_TRANSFER_CONFIG,
  buildVietQrUrl,
  formatPaymentCountdown,
  isOrderPaymentExpired,
  PENDING_PAYMENT_EXPIRE_HOURS,
  type PaymentMethod,
} from "@/constants/payment.constants";

type OrderInfo = {
  order_code: string;
  amount: number;
  vip_package_days: number;
  status: string;
  payment_method?: PaymentMethod;
  transfer_content?: string;
  expires_at?: string;
  is_expired?: boolean;
};

const PaymentPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { currentUser } = useSelector((state: RootState) => state.auth);

  const orderCode = searchParams.get("order_code");
  const vipAction = searchParams.get("vip_action") || "upgrade";

  const [orderInfo, setOrderInfo] = useState<OrderInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [bankRef, setBankRef] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<
    "pending" | "awaiting_confirmation" | "completed" | "failed" | "cancelled" | null
  >(null);
  const didAutoCopyContent = useRef(false);
  const [countdown, setCountdown] = useState("");

  useEffect(() => {
    if (!orderCode) {
      toast.error("Thông tin đơn hàng không hợp lệ");
      navigate("/profile");
      return;
    }
    fetchOrderInfo();
  }, [orderCode]);

  const fetchOrderInfo = async () => {
    try {
      setLoading(true);
      const response = await paymentAPI.checkOrderStatus(orderCode!);
      const data = (response as { data?: OrderInfo })?.data ?? response;
      setOrderInfo(data as OrderInfo);
      const s = data.status as string;
      if (s === "completed") setPaymentStatus("completed");
      else if (s === "awaiting_confirmation") setPaymentStatus("awaiting_confirmation");
      else if (s === "failed") setPaymentStatus("failed");
      else if (s === "cancelled") setPaymentStatus("cancelled");
      else setPaymentStatus("pending");
    } catch {
      toast.error("Không tải được đơn hàng");
    } finally {
      setLoading(false);
    }
  };

  const copyText = (text: string, field: string, silent = false) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    if (!silent) toast.success("Đã sao chép");
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Tự sinh + sao chép nội dung CK (= mã đơn) khi vào trang chuyển khoản
  useEffect(() => {
    if (didAutoCopyContent.current || !orderInfo || loading) return;
    const isBank = orderInfo.payment_method === "bank_transfer";
    if (!isBank || paymentStatus !== "pending") return;

    const content = orderInfo.transfer_content || orderInfo.order_code;
    didAutoCopyContent.current = true;
    copyText(content, "content", true);
    toast.info(
      `Nội dung CK: ${content} — đã sao chép. Quét QR thì app ngân hàng tự điền sẵn.`,
      { autoClose: 5000 }
    );
  }, [orderInfo, loading, paymentStatus]);

  useEffect(() => {
    if (!orderInfo?.expires_at || paymentStatus !== "pending") return;
    const tick = () =>
      setCountdown(formatPaymentCountdown(orderInfo.expires_at!));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [orderInfo?.expires_at, paymentStatus]);

  useEffect(() => {
    if (countdown === "Đã hết hạn" && paymentStatus === "pending" && orderCode) {
      fetchOrderInfo();
    }
  }, [countdown, paymentStatus, orderCode]);

  const paymentExpired =
    orderInfo &&
    isOrderPaymentExpired(
      orderInfo.status,
      orderInfo.expires_at,
      orderInfo.is_expired
    );

  const handleVerifyPayment = async () => {
    if (!orderCode) return;
    if (paymentExpired) {
      toast.error("Đơn đã hết hạn. Tạo đơn mới từ trang hồ sơ.");
      return;
    }
    const isBank = orderInfo?.payment_method === "bank_transfer";
    if (isBank && !bankRef.trim()) {
      toast.error("Vui lòng nhập mã giao dịch / nội dung chuyển khoản");
      return;
    }

    try {
      setVerifying(true);
      const transactionId = isBank
        ? bankRef.trim()
        : `TXN-${Date.now()}`;
      const res = await paymentAPI.verifyPayment(orderCode, transactionId);
      const data = (res as { data?: { awaiting_admin?: boolean } })?.data ?? res;
      await fetchOrderInfo();

      if (isBank && (data as { awaiting_admin?: boolean }).awaiting_admin) {
        setPaymentStatus("awaiting_confirmation");
        toast.success(
          "Đã gửi xác nhận. Admin sẽ kiểm tra chuyển khoản và kích hoạt VIP."
        );
        return;
      }

      setPaymentStatus("completed");
      await handleAutoUpgradeVIP();
    } catch {
      setPaymentStatus("failed");
      toast.error("Xác nhận thanh toán thất bại");
    } finally {
      setVerifying(false);
    }
  };

  const handleAutoUpgradeVIP = async () => {
    try {
      if (!currentUser?.id || !orderInfo?.vip_package_days) return;

      const { default: vipAPI } = await import("@/services/vipAPI");
      if (vipAction === "renew") {
        await vipAPI.renewVip(currentUser.id, orderInfo.vip_package_days);
      } else {
        await vipAPI.upgradeToVip(currentUser.id, orderInfo.vip_package_days);
      }

      toast.success(
        vipAction === "renew"
          ? "Gia hạn VIP thành công!"
          : "Nâng cấp VIP thành công!"
      );
      navigate("/profile");
    } catch {
      toast.error("Kích hoạt VIP thất bại — liên hệ hỗ trợ");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[rgb(3,3,43)] text-white">
        Đang tải đơn hàng...
      </div>
    );
  }

  if (!orderInfo) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[rgb(3,3,43)] text-white">
        <p>Không tìm thấy đơn hàng</p>
        <Link to="/profile" className="text-violet-400 hover:underline">
          Về hồ sơ
        </Link>
      </div>
    );
  }

  const packageInfo = VIP_PACKAGE_INFO[orderInfo.vip_package_days as keyof typeof VIP_PACKAGE_INFO];
  const isBank = orderInfo.payment_method === "bank_transfer";
  const transferContent = orderInfo.transfer_content || orderInfo.order_code;
  const vietQrUrl = buildVietQrUrl(orderInfo.amount, transferContent);

  return (
    <div className="relative min-h-screen w-full bg-[rgb(3,3,43)] py-8 px-4">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -left-20 top-0 h-48 w-48 rounded-full bg-violet-600/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-lg">
        <div className="overflow-hidden rounded-2xl bg-[#12122a] ring-1 ring-white/10">
          <div className="bg-gradient-to-r from-amber-500/20 via-violet-600/20 to-fuchsia-600/10 px-6 py-5 text-center">
            <h1 className="font-oswald text-2xl font-bold uppercase tracking-wide text-white">
              Thanh toán VIP
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              {isBank ? (
                <span className="inline-flex items-center gap-1">
                  <Building2 size={14} /> Chuyển khoản ngân hàng
                </span>
              ) : (
                <span className="inline-flex items-center gap-1">
                  <Zap size={14} /> Thanh toán demo
                </span>
              )}
            </p>
          </div>

          <div className="space-y-5 p-5 sm:p-6">
            {/* Thông tin đơn */}
            <div className="space-y-3 rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
              <Row
                label="Mã đơn"
                value={orderInfo.order_code}
                onCopy={() => copyText(orderInfo.order_code, "order")}
                copied={copiedField === "order"}
              />
              <Row label="Gói" value={packageInfo?.name ?? `${orderInfo.vip_package_days} ngày`} />
              <Row
                label="Số tiền"
                value={`${Number(orderInfo.amount).toLocaleString("vi-VN")}₫`}
                highlight
              />
            </div>

            {paymentStatus === "pending" && isBank && !paymentExpired && (
              <>
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-center text-sm text-amber-200">
                  Hạn thanh toán:{" "}
                  <strong className="text-amber-100">{countdown}</strong>
                  <span className="mt-1 block text-xs text-amber-200/80">
                    ({PENDING_PAYMENT_EXPIRE_HOURS} giờ kể từ khi tạo đơn)
                  </span>
                </div>
                <div className="rounded-xl border border-violet-500/30 bg-violet-600/10 p-4 text-center">
                  <p className="mb-3 text-sm text-slate-300">
                    Quét mã QR bằng app ngân hàng
                  </p>
                  <div className="inline-block overflow-hidden rounded-xl bg-white p-2">
                    <img
                      src={vietQrUrl}
                      alt="VietQR"
                      className="h-52 w-52 object-contain"
                    />
                  </div>
                </div>

                <div className="space-y-2 rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Hoặc chuyển khoản thủ công
                  </p>
                  <BankRow
                    label="Ngân hàng"
                    value={BANK_TRANSFER_CONFIG.bankName}
                    onCopy={() => copyText(BANK_TRANSFER_CONFIG.bankName, "bank")}
                    copied={copiedField === "bank"}
                  />
                  <BankRow
                    label="Số tài khoản"
                    value={BANK_TRANSFER_CONFIG.accountNumber}
                    onCopy={() =>
                      copyText(BANK_TRANSFER_CONFIG.accountNumber, "stk")
                    }
                    copied={copiedField === "stk"}
                  />
                  <BankRow
                    label="Chủ tài khoản"
                    value={BANK_TRANSFER_CONFIG.accountName}
                    onCopy={() =>
                      copyText(BANK_TRANSFER_CONFIG.accountName, "name")
                    }
                    copied={copiedField === "name"}
                  />
                  <BankRow
                    label="Nội dung CK"
                    value={transferContent}
                    highlight
                    onCopy={() => copyText(transferContent, "content")}
                    copied={copiedField === "content"}
                  />
                </div>

                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                  Nội dung CK tự gắn theo mã đơn:{" "}
                  <strong className="text-amber-100">{transferContent}</strong>.
                  Quét QR → app ngân hàng điền sẵn; CK thủ công thì dán nội dung đã
                  sao chép.
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-500">
                    Mã giao dịch / ghi chú (sau khi chuyển)
                  </label>
                  <input
                    type="text"
                    value={bankRef}
                    onChange={(e) => setBankRef(e.target.value)}
                    placeholder="VD: FT24051xxxxx hoặc số tham chiếu"
                    className="w-full rounded-xl border-0 bg-white/5 px-4 py-3 text-sm text-white ring-1 ring-white/15 focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>
              </>
            )}

            {paymentStatus === "pending" && !isBank && !paymentExpired && (
              <div className="space-y-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-center text-sm text-amber-200">
                <p>
                  Hạn thanh toán: <strong>{countdown}</strong> (
                  {PENDING_PAYMENT_EXPIRE_HOURS} giờ)
                </p>
                <p>Chế độ demo — bấm xác nhận để giả lập thanh toán thành công.</p>
              </div>
            )}

            {(paymentExpired ||
              (paymentStatus === "cancelled" && orderInfo.is_expired)) && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-center text-sm text-red-200">
                <p className="font-semibold">Đơn đã hết hạn thanh toán (24 giờ)</p>
                <p className="mt-2 text-xs">
                  Vui lòng tạo đơn mới từ hồ sơ nếu vẫn muốn nâng cấp VIP.
                </p>
                <Link
                  to="/profile"
                  className="mt-3 inline-block text-violet-300 underline hover:text-violet-200"
                >
                  Về hồ sơ
                </Link>
              </div>
            )}

            {paymentStatus === "awaiting_confirmation" && (
              <div className="space-y-3 rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 text-center text-sm text-blue-200">
                <p>
                  Đã báo chuyển khoản. Vui lòng chờ admin xác nhận — VIP sẽ được kích hoạt
                  sau khi duyệt.
                </p>
                <Link
                  to="/payment-history"
                  className="inline-flex items-center justify-center rounded-lg bg-blue-600/30 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white ring-1 ring-blue-400/40 hover:bg-blue-600/50"
                >
                  Xem lịch sử & cập nhật trạng thái
                </Link>
              </div>
            )}

            {paymentStatus === "completed" && (
              <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-center text-sm text-green-300">
                {isBank
                  ? "Thanh toán đã được duyệt. VIP đã được kích hoạt."
                  : "Thanh toán thành công. VIP đã được kích hoạt."}
              </div>
            )}

            {paymentStatus === "cancelled" && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-center text-sm text-red-300">
                Đơn đã bị từ chối. Liên hệ hỗ trợ nếu bạn đã chuyển khoản.
              </div>
            )}

            {paymentStatus === "failed" && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-center text-sm text-red-300">
                Xác nhận thất bại. Kiểm tra lại và thử lại.
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate("/profile")}
                className="flex-1 rounded-xl bg-white/5 py-3 text-sm font-semibold text-white ring-1 ring-white/15 hover:bg-white/10"
              >
                Quay lại
              </button>
              {paymentStatus === "pending" && !paymentExpired && (
                <button
                  type="button"
                  onClick={handleVerifyPayment}
                  disabled={verifying}
                  className="flex-1 rounded-xl bg-gradient-to-r from-red-600 to-violet-600 py-3 text-sm font-bold uppercase tracking-wider text-white disabled:opacity-50"
                >
                  {verifying
                    ? "Đang xác nhận..."
                    : isBank
                      ? "Đã chuyển khoản"
                      : "Xác nhận"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function Row({
  label,
  value,
  highlight,
  onCopy,
  copied,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  onCopy?: () => void;
  copied?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-sm text-slate-400">{label}</span>
      <div className="flex items-center gap-2">
        <span
          className={`text-sm font-semibold ${highlight ? "text-amber-300" : "text-white"}`}
        >
          {value}
        </span>
        {onCopy && (
          <button
            type="button"
            onClick={onCopy}
            className="text-slate-400 hover:text-white"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
          </button>
        )}
      </div>
    </div>
  );
}

function BankRow(props: Parameters<typeof Row>[0]) {
  return <Row {...props} />;
}

export default PaymentPage;


