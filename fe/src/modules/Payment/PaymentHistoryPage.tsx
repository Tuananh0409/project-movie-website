import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import clsx from "clsx";
import {
  Building2,
  ChevronRight,
  Clock,
  ExternalLink,
  RefreshCw,
  Receipt,
} from "lucide-react";
import { FaHome } from "react-icons/fa";
import { RootState } from "@/modules/Auth/store/store";
import paymentAPI from "@/services/paymentAPI";
import {
  ORDER_STATUS_CONFIG,
  PAYMENT_METHOD_LABELS,
  formatPaymentCountdown,
  getOrderDisplayStatus,
  getOrderStatusPresentation,
  isOrderExpiredOrder,
  isOrderPaymentExpired,
  PENDING_PAYMENT_EXPIRE_HOURS,
  type OrderDisplayStatus,
  type PaymentMethod,
} from "@/constants/payment.constants";

export type UserPaymentOrder = {
  id: number;
  order_code: string;
  amount: number;
  vip_package_days: number;
  package_name: string;
  vip_action: string;
  payment_method: string;
  status: string;
  transfer_content: string;
  transaction_id: string | null;
  created_at: string;
  paid_at: string | null;
  expires_at?: string;
  is_expired?: boolean;
  is_admin_rejected?: boolean;
  display_status?: string;
  notes?: string | null;
};

const STATUS_TONE_CLASS: Record<
  (typeof ORDER_STATUS_CONFIG)[OrderDisplayStatus]["tone"],
  string
> = {
  amber:
    "border-amber-500/40 bg-amber-500/10 text-amber-200",
  blue: "border-blue-500/40 bg-blue-500/10 text-blue-200",
  green:
    "border-emerald-500/40 bg-emerald-500/10 text-emerald-200",
  red: "border-red-500/40 bg-red-500/10 text-red-200",
  slate:
    "border-slate-500/40 bg-slate-500/10 text-slate-300",
};

function StatusBadge({
  order,
  sepayAuto,
}: {
  order: UserPaymentOrder;
  sepayAuto: boolean;
}) {
  const cfg = getOrderStatusPresentation(order, sepayAuto);
  return (
    <span
      className={clsx(
        "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        STATUS_TONE_CLASS[cfg.tone]
      )}
    >
      {cfg.label}
    </span>
  );
}

const PaymentHistoryPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, currentUser } = useSelector(
    (state: RootState) => state.auth
  );
  const [orders, setOrders] = useState<UserPaymentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [sepayAuto, setSepayAuto] = useState(false);

  const fetchOrders = useCallback(async () => {
    if (!currentUser?.id) return;
    try {
      setLoading(true);
      const res = await paymentAPI.getUserOrders(currentUser.id);
      const data = (res as { data?: { orders?: UserPaymentOrder[] } })?.data ?? res;
      const list =
        (data as { orders?: UserPaymentOrder[] }).orders ??
        (Array.isArray(data) ? data : []);
      setOrders(list as UserPaymentOrder[]);
    } catch {
      toast.error("Không tải được lịch sử thanh toán");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    if (!isAuthenticated || !currentUser) {
      navigate("/login");
      return;
    }
    fetchOrders();
    paymentAPI
      .getPaymentConfig()
      .then((res) => {
        const data = (res as { data?: { sepay_auto_confirm?: boolean } })?.data ?? res;
        setSepayAuto(Boolean((data as { sepay_auto_confirm?: boolean }).sepay_auto_confirm));
      })
      .catch(() => setSepayAuto(false));
  }, [isAuthenticated, currentUser, fetchOrders, navigate]);

  const hasAwaitingAuto = orders.some(
    (o) =>
      o.status === "pending" || o.status === "awaiting_confirmation"
  );

  useEffect(() => {
    if (!sepayAuto || !hasAwaitingAuto) return;
    const id = setInterval(() => fetchOrders(), 5000);
    return () => clearInterval(id);
  }, [sepayAuto, hasAwaitingAuto, fetchOrders]);

  if (!isAuthenticated || !currentUser) {
    return null;
  }

  return (
    <div className="relative min-h-screen w-full bg-[rgb(3,3,43)] py-8 px-4">
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden
      >
        <div className="absolute -left-20 top-0 h-48 w-48 rounded-full bg-violet-600/10 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-3xl">
        <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-slate-400">
          <Link to="/" className="flex items-center gap-1 text-white hover:text-violet-300">
            <FaHome size={14} className="text-red-500" />
            Trang chủ
          </Link>
          <ChevronRight size={14} />
          <Link to="/profile" className="hover:text-white">
            Hồ sơ
          </Link>
          <ChevronRight size={14} />
          <span className="text-white">Lịch sử thanh toán</span>
        </nav>

        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 font-oswald text-2xl font-bold uppercase tracking-wide text-white sm:text-3xl">
              <Receipt className="text-violet-400" size={28} />
              Lịch sử thanh toán
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              {sepayAuto
                ? "SePay bật — trang tự làm mới khi đơn đang chờ xác nhận."
                : "Theo dõi trạng thái đơn VIP — bấm làm mới sau khi admin duyệt."}
            </p>
          </div>
          <button
            type="button"
            onClick={fetchOrders}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-violet-600/20 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Làm mới
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-16 text-slate-400">
            <RefreshCw className="animate-spin" size={32} />
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl bg-[#12122a] p-10 text-center ring-1 ring-white/10">
            <Receipt className="mx-auto mb-3 text-slate-500" size={40} />
            <p className="text-white font-semibold">Chưa có đơn thanh toán</p>
            <p className="mt-2 text-sm text-slate-400">
              Nâng cấp VIP từ trang hồ sơ để tạo đơn đầu tiên.
            </p>
            <Link
              to="/profile"
              className="mt-6 inline-block rounded-xl bg-gradient-to-r from-red-600 to-violet-600 px-6 py-2.5 text-sm font-bold text-white"
            >
              Về hồ sơ
            </Link>
          </div>
        ) : (
          <ul className="space-y-4">
            {orders.map((order) => {
              const displayStatus = getOrderDisplayStatus(order);
              const statusCfg = getOrderStatusPresentation(order, sepayAuto);
              const method = order.payment_method as PaymentMethod;
              const expired =
                isOrderExpiredOrder(order) ||
                isOrderPaymentExpired(
                  order.status,
                  order.expires_at,
                  order.is_expired
                );
              const canContinue =
                order.status === "pending" &&
                order.payment_method === "bank_transfer" &&
                !expired;

              return (
                <li
                  key={order.id}
                  className="overflow-hidden rounded-2xl bg-[#12122a] ring-1 ring-white/10 transition hover:ring-violet-500/30"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/5 px-5 py-4">
                    <div>
                      <p className="font-mono text-sm font-bold text-white">
                        {order.order_code}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                        <Clock size={12} />
                        {new Date(order.created_at).toLocaleString("vi-VN")}
                      </p>
                    </div>
                    <StatusBadge order={order} sepayAuto={sepayAuto} />
                  </div>

                  <div className="space-y-3 px-5 py-4 text-sm">
                    <div className="flex flex-wrap justify-between gap-2">
                      <span className="text-slate-400">Gói VIP</span>
                      <span className="font-semibold text-white">
                        {order.package_name}
                        <span className="ml-1 text-xs font-normal text-slate-500">
                          ({order.vip_action === "renew" ? "Gia hạn" : "Nâng cấp"})
                        </span>
                      </span>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2">
                      <span className="text-slate-400">Số tiền</span>
                      <span className="font-bold text-amber-300">
                        {Number(order.amount).toLocaleString("vi-VN")}₫
                      </span>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2">
                      <span className="text-slate-400">Phương thức</span>
                      <span className="flex items-center gap-1.5 text-white">
                        <Building2 size={14} className="text-violet-400" />
                        {PAYMENT_METHOD_LABELS[method] ?? order.payment_method}
                      </span>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2">
                      <span className="text-slate-400">Nội dung CK</span>
                      <span className="font-mono text-xs text-violet-300">
                        {order.transfer_content}
                      </span>
                    </div>

                    {order.status === "pending" && order.expires_at && !expired && (
                      <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                        Hạn thanh toán:{" "}
                        <strong>{formatPaymentCountdown(order.expires_at)}</strong>
                        <span className="text-amber-200/70">
                          {" "}
                          (tối đa {PENDING_PAYMENT_EXPIRE_HOURS} giờ)
                        </span>
                      </p>
                    )}

                    {displayStatus === "expired" && (
                      <p className="rounded-lg border border-slate-500/30 bg-slate-500/10 px-3 py-2 text-xs text-slate-200">
                        Đơn đã hết hạn sau {PENDING_PAYMENT_EXPIRE_HOURS} giờ. Tạo đơn
                        mới từ hồ sơ để thanh toán lại.
                      </p>
                    )}

                    {displayStatus === "rejected" && order.notes && (
                      <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                        {order.notes}
                      </p>
                    )}

                    <p
                      className={clsx(
                        "rounded-lg border px-3 py-2 text-xs",
                        STATUS_TONE_CLASS[statusCfg.tone]
                      )}
                    >
                      {statusCfg.hint}
                    </p>

                    {order.paid_at && (
                      <p className="text-xs text-slate-500">
                        Hoàn tất:{" "}
                        {new Date(order.paid_at).toLocaleString("vi-VN")}
                      </p>
                    )}

                    {canContinue && (
                      <Link
                        to={`/payment?order_code=${order.order_code}&vip_action=${order.vip_action}`}
                        className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-violet-600 py-2.5 text-xs font-bold uppercase tracking-wider text-white"
                      >
                        Tiếp tục thanh toán
                        <ExternalLink size={14} />
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default PaymentHistoryPage;
