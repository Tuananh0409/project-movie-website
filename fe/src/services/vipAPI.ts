import { safeApiClient } from "@/services/axiosClient";
import { VIP_PACKAGES } from "@/constants/vip.constants";

const vipAPI = {
  // Nâng cấp user lên VIP
  upgradeToVip: (userId: number, packageDays: VIP_PACKAGES) =>
    safeApiClient.post(`/user/${userId}/upgrade-vip`, { package: packageDays }),

  // Gia hạn VIP
  renewVip: (userId: number, packageDays: VIP_PACKAGES) =>
    safeApiClient.post(`/user/${userId}/renew-vip`, { package: packageDays }),

  // Kiểm tra trạng thái VIP
  checkVipStatus: (userId: number) =>
    safeApiClient.get(`/user/${userId}/vip-status`),

  // Hủy VIP
  cancelVip: (userId: number) =>
    safeApiClient.post(`/user/${userId}/cancel-vip`),
};

const authAPI = {
  // Đổi mật khẩu
  changePassword: (oldPassword: string, newPassword: string) =>
    safeApiClient.post("/auth/change-password", { oldPassword, newPassword }),
};

export { vipAPI, authAPI };
export default vipAPI;
