import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Check, RefreshCw, X } from "lucide-react";
import paymentAPI from "@/services/paymentAPI";
import { VIP_PACKAGE_INFO } from "@/constants/vip.constants";
import { getOrderDisplayStatus } from "@/constants/payment.constants";
import {
  AdminPageHeader,
  AdminCard,
  AdminBadge,
  AdminLoading,
  AdminEmptyState,
  AdminTabGroup,
} from "@/components/Admin";
import { Button } from "@/components/Button/ButtonAdmin";

export type AdminOrder = {
  id: number;
  order_code: string;
  user_id: number;
  username: string | null;
  email: string | null;
  amount: number;
  vip_package_days: number;
  vip_action: string;
  payment_method: string;
  status: string;
  transaction_id: string | null;
  transfer_content: string;
  notes: string | null;
  created_at: string;
  paid_at: string | null;
  display_status?: string;
  is_expired?: boolean;
  is_admin_rejected?: boolean;
};

const STATUS_TABS = [
  { key: "queue", label: "Chờ duyệt" },
  { key: "awaiting_confirmation", label: "Đã báo CK" },
  { key: "pending", label: "Chưa báo CK" },
  { key: "completed", label: "Hoàn tất" },
  { key: "expired", label: "Hết hạn" },
  { key: "rejected", label: "Từ chối" },
  { key: "all", label: "Tất cả" },
] as const;

function statusBadge(order: AdminOrder) {
  switch (getOrderDisplayStatus(order)) {
    case "awaiting_confirmation":
      return <AdminBadge variant="warning">Chờ admin duyệt</AdminBadge>;
    case "pending":
      return <AdminBadge variant="info">Chờ thanh toán</AdminBadge>;
    case "completed":
      return <AdminBadge variant="success">Hoàn tất</AdminBadge>;
    case "expired":
      return <AdminBadge variant="default">Hết hạn</AdminBadge>;
    case "rejected":
      return <AdminBadge variant="danger">Từ chối</AdminBadge>;
    case "cancelled":
      return <AdminBadge variant="default">Đã hủy</AdminBadge>;
    case "failed":
      return <AdminBadge variant="danger">Thất bại</AdminBadge>;
    default:
      return <AdminBadge>{order.status}</AdminBadge>;
  }
}

export default function AdminPayments() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>("queue");
  const [actingId, setActingId] = useState<number | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const statusParam =
        activeTab === "queue" ? undefined : activeTab;
      const data = await paymentAPI.adminListOrders(statusParam);
      setOrders((data?.orders ?? []) as AdminOrder[]);
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ??
        (err as { message?: string })?.message;
      toast.error(message || "Không tải được danh sách thanh toán");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleApprove = async (order: AdminOrder) => {
    if (
      !window.confirm(
        `Duyệt đơn ${order.order_code}?\nSẽ kích hoạt VIP cho ${order.username || order.user_id}.`
      )
    ) {
      return;
    }
    try {
      setActingId(order.id);
      await paymentAPI.adminApproveOrder(order.id);
      toast.success("Đã duyệt và kích hoạt VIP");
      fetchOrders();
    } catch {
      toast.error("Duyệt thất bại");
    } finally {
      setActingId(null);
    }
  };

  const handleReject = async (order: AdminOrder) => {
    const reason = window.prompt("Lý do từ chối (tùy chọn):");
    if (reason === null) return;
    try {
      setActingId(order.id);
      await paymentAPI.adminRejectOrder(order.id, reason || undefined);
      toast.success("Đã từ chối đơn");
      fetchOrders();
    } catch {
      toast.error("Từ chối thất bại");
    } finally {
      setActingId(null);
    }
  };

  const packageLabel = (days: number) =>
    VIP_PACKAGE_INFO[days as keyof typeof VIP_PACKAGE_INFO]?.name ??
    `${days} ngày`;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Quản lý thanh toán VIP"
        description="Duyệt chuyển khoản ngân hàng — kiểm tra app Techcombank trước khi xác nhận."
        action={
          <Button variant="secondary" onClick={fetchOrders} disabled={loading}>
            <RefreshCw size={16} className="mr-2 inline" />
            Làm mới
          </Button>
        }
      />

      <AdminTabGroup
        tabs={STATUS_TABS.map((t) => ({ id: t.key, label: t.label }))}
        activeId={activeTab}
        onChange={setActiveTab}
        className="mb-6"
      />

      {loading ? (
        <AdminLoading message="Đang tải đơn thanh toán..." />
      ) : orders.length === 0 ? (
        <AdminEmptyState
          title="Không có đơn nào"
          description={
            activeTab === "queue" || activeTab === "awaiting_confirmation"
              ? "Chưa có user báo đã chuyển khoản."
              : "Thử tab khác hoặc bấm Làm mới."
          }
        />
      ) : (
        <AdminCard className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Mã đơn / Nội dung CK</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Gói</th>
                  <th className="px-4 py-3">Số tiền</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3">Mã GD user</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="bg-white dark:bg-slate-900/50"
                  >
                    <td className="px-4 py-3">
                      <p className="font-mono font-semibold text-slate-900 dark:text-white">
                        {order.order_code}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(order.created_at).toLocaleString("vi-VN")}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 dark:text-white">
                        {order.username ?? `#${order.user_id}`}
                      </p>
                      <p className="text-xs text-slate-500">{order.email}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                      {packageLabel(order.vip_package_days)}
                      <span className="ml-1 text-xs text-slate-500">
                        ({order.vip_action === "renew" ? "Gia hạn" : "Nâng cấp"})
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-amber-700 dark:text-amber-400">
                      {Number(order.amount).toLocaleString("vi-VN")}₫
                    </td>
                    <td className="px-4 py-3">
                      {statusBadge(order)}
                      {order.notes &&
                        (order.is_expired || order.is_admin_rejected) && (
                          <p className="mt-1 max-w-[200px] text-xs text-slate-500">
                            {order.notes}
                          </p>
                        )}
                    </td>
                    <td className="max-w-[140px] truncate px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-400">
                      {order.transaction_id || "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {order.status === "awaiting_confirmation" ? (
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={actingId === order.id}
                            onClick={() => handleApprove(order)}
                          >
                            <Check size={14} className="mr-1 inline" />
                            Duyệt
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            disabled={actingId === order.id}
                            onClick={() => handleReject(order)}
                          >
                            <X size={14} className="mr-1 inline" />
                            Từ chối
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>
      )}
    </div>
  );
}
