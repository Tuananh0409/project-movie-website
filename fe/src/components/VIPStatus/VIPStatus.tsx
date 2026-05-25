import React from "react";

interface VIPStatusProps {
  isVip: boolean;
  isVipActive: boolean;
  vipExpiryDate: string | null;
  daysRemaining: number;
}

const VIPStatus: React.FC<VIPStatusProps> = ({
  isVip,
  isVipActive,
  vipExpiryDate,
  daysRemaining,
}) => {
  if (!isVip) {
    return (
      <div className="bg-gradient-to-r from-gray-600 to-gray-700 p-4 rounded-lg border border-gray-500">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-300">📌 Trạng thái</p>
            <p className="text-lg font-semibold text-gray-200">Tài khoản thường</p>
          </div>
          <span className="text-3xl">👤</span>
        </div>
      </div>
    );
  }

  if (isVipActive) {
    return (
      <div className="bg-gradient-to-r from-yellow-500 via-yellow-600 to-orange-600 p-4 rounded-lg border border-yellow-400 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-yellow-100">⭐ Trạng thái VIP</p>
            <p className="text-lg font-bold text-white">VIP ĐANG HOẠT ĐỘNG</p>
            <p className="text-xs text-yellow-50 mt-1">
              Hết hạn: {new Date(vipExpiryDate!).toLocaleDateString("vi-VN")} ({daysRemaining} ngày)
            </p>
          </div>
          <span className="text-4xl animate-pulse">👑</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-red-600 to-red-700 p-4 rounded-lg border border-red-500">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-red-100">⏰ Trạng thái VIP</p>
          <p className="text-lg font-semibold text-white">VIP HẾT HẠN</p>
          <p className="text-xs text-red-100 mt-1">
            Hết hạn lúc: {new Date(vipExpiryDate!).toLocaleDateString("vi-VN")}
          </p>
        </div>
        <span className="text-3xl">🔒</span>
      </div>
    </div>
  );
};

export default VIPStatus;
