import axios from "@/core/axios";
import { safeApiClient } from "@/services/axiosClient";
import { VIP_PACKAGES } from "@/constants/vip.constants";
import type { PaymentMethod } from "@/constants/payment.constants";

const paymentAPI = {
  createPayment: (
    userId: number,
    packageDays: VIP_PACKAGES,
    paymentMethod: PaymentMethod = "bank_transfer",
    vipAction: "upgrade" | "renew" = "upgrade"
  ) =>
    safeApiClient.post("/payment/create", {
      user_id: userId,
      vip_package_days: packageDays,
      payment_method: paymentMethod,
      vip_action: vipAction,
    }),

  // Verify payment (xác nhận thanh toán)
  verifyPayment: (orderCode: string, transactionId: string) =>
    safeApiClient.post("/payment/verify", {
      order_code: orderCode,
      transaction_id: transactionId,
    }),

  // Check order status
  checkOrderStatus: (orderCode: string) =>
    safeApiClient.get(`/payment/order-status?order_code=${orderCode}`),

  // Get user orders
  getUserOrders: (userId: number) =>
    safeApiClient.get(`/payment/user/${userId}/orders`),

  adminListOrders: async (status?: string) => {
    const { data } = await axios.get<{
      success: boolean;
      orders: unknown[];
    }>("/payment/admin/orders", {
      params: status ? { status } : undefined,
    });
    return data;
  },

  adminApproveOrder: async (orderId: number) => {
    const { data } = await axios.post(
      `/payment/admin/orders/${orderId}/approve`
    );
    return data;
  },

  adminRejectOrder: async (orderId: number, reason?: string) => {
    const { data } = await axios.post(
      `/payment/admin/orders/${orderId}/reject`,
      { reason }
    );
    return data;
  },
};

export default paymentAPI;
