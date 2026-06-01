import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "@/modules/Auth/store/store";
import paymentAPI from "@/services/paymentAPI";
import vipPackageAPI, { type VipPackage } from "@/services/vipPackageAPI";
import { Building2, Loader2 } from "lucide-react";

export type VipModalMode = "upgrade" | "renew";

type CreatePaymentPayload = {
  success?: boolean;
  order_code?: string;
};

interface VIPUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode?: VipModalMode;
}

function formatPrice(value: number): string {
  return `${Number(value).toLocaleString("vi-VN")}đ`;
}

const VIPUpgradeModal: React.FC<VIPUpgradeModalProps> = ({
  isOpen,
  onClose,
  mode = "upgrade",
}) => {
  const isRenew = mode === "renew";
  const navigate = useNavigate();
  const { currentUser } = useSelector((state: RootState) => state.auth);
  const [packages, setPackages] = useState<VipPackage[]>([]);
  const [packagesLoading, setPackagesLoading] = useState(false);
  const [selectedPackageId, setSelectedPackageId] = useState<number | null>(null);
  const [upgradeLoading, setUpgradeLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setPackagesLoading(true);
    vipPackageAPI
      .listPublic()
      .then((list) => {
        if (!active) return;
        setPackages(list);
        setSelectedPackageId(null);
      })
      .catch(() => {
        if (!active) return;
        setPackages([]);
      })
      .finally(() => {
        if (active) setPackagesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen]);

  const handleUpgrade = async () => {
    if (selectedPackageId === null || !currentUser?.id) return;

    try {
      setUpgradeLoading(true);
      const response = await paymentAPI.createPayment(
        currentUser.id,
        selectedPackageId,
        mode
      );
      const paymentData = (response?.data || response) as CreatePaymentPayload;

      if (paymentData.success && paymentData.order_code) {
        onClose();
        setSelectedPackageId(null);

        navigate(
          `/payment?order_code=${paymentData.order_code}&vip_action=${mode}`
        );
      } else {
        alert("Tạo đơn hàng thất bại!");
      }
    } catch (error) {
      console.error("Error creating payment:", error);
      alert("Có lỗi xảy ra khi tạo đơn hàng!");
    } finally {
      setUpgradeLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="max-h-screen w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-700 bg-[#070720]">
        <div className="flex items-center justify-between bg-gradient-to-r from-yellow-500 to-orange-600 p-6">
          <div className="flex items-center gap-3">
            <span className="text-4xl">👑</span>
            <div>
              <h2 className="text-2xl font-bold text-white">
                {isRenew ? "Gia hạn VIP" : "Nâng cấp lên VIP"}
              </h2>
              <p className="text-sm text-yellow-100">
                {isRenew
                  ? "Thêm ngày sử dụng — thời hạn cộng dồn nếu VIP còn hạn"
                  : "Trải nghiệm nhiều quyền lợi độc quyền"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-2xl text-white transition hover:opacity-75"
          >
            ✕
          </button>
        </div>

        <div className="p-6">
          {packagesLoading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-gray-400">
              <Loader2 size={20} className="animate-spin" />
              Đang tải gói VIP...
            </div>
          ) : packages.length === 0 ? (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-center text-sm text-amber-200">
              Hiện chưa có gói VIP nào khả dụng. Vui lòng quay lại sau.
            </div>
          ) : (
            <div
              className={`mb-6 grid grid-cols-1 gap-4 ${
                packages.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2"
              }`}
            >
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  onClick={() => setSelectedPackageId(pkg.id)}
                  className={`relative cursor-pointer rounded-lg border-2 p-4 transition hover:scale-105 ${
                    selectedPackageId === pkg.id
                      ? "border-yellow-500 bg-yellow-500/10 shadow-lg shadow-yellow-500/20"
                      : "border-gray-600 bg-[#1a1b3d] hover:border-gray-500"
                  }`}
                >
                  {pkg.savings_label && (
                    <div className="absolute -top-3 right-4 rounded-full bg-red-500 px-2 py-1 text-xs font-bold text-white">
                      {pkg.savings_label}
                    </div>
                  )}

                  <h3 className="mb-2 text-lg font-bold text-white">
                    {pkg.name}
                  </h3>
                  <p className="mb-3 text-sm text-gray-300">
                    {pkg.description || `Truy cập VIP trong ${pkg.days} ngày`}
                  </p>
                  <p className="text-2xl font-bold text-yellow-400">
                    {formatPrice(pkg.price)}
                  </p>

                  {selectedPackageId === pkg.id && (
                    <div className="mt-3 rounded bg-yellow-500/20 p-2 text-center text-xs text-yellow-300">
                      ✓ Đã chọn
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Phương thức thanh toán — chỉ còn chuyển khoản */}
          <div className="mb-6 flex items-start gap-3 rounded-xl border-2 border-violet-400/60 bg-gradient-to-br from-violet-600/20 to-violet-900/15 p-4 shadow-lg shadow-violet-500/15">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-500 text-white"
              aria-hidden
            >
              <Building2 size={22} />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-sm font-bold text-white">
                Chuyển khoản ngân hàng
              </p>
              <p className="mt-1 text-xs leading-relaxed text-gray-200">
                Quét mã QR hoặc chuyển khoản — nhập mã đơn sau khi CK. Admin sẽ
                kiểm tra và kích hoạt VIP sau khi tiền về.
              </p>
            </div>
          </div>

          <div className="mb-6 rounded-lg bg-[#1a1b3d] p-4">
            <h3 className="mb-3 font-bold text-white">✨ Lợi ích VIP:</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>✓ Xem phim/anime không giới hạn HD/4K</li>
              <li>✓ Không có quảng cáo</li>
              <li>✓ Tải xuống phim/tập để xem offline</li>
              <li>✓ Ưu tiên hỗ trợ khách hàng</li>
              <li>✓ Nội dung độc quyền VIP</li>
            </ul>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 rounded-lg bg-gray-700 py-3 font-semibold text-white transition hover:bg-gray-600"
            >
              Hủy
            </button>
            <button
              onClick={handleUpgrade}
              disabled={selectedPackageId === null || upgradeLoading}
              className="flex-1 rounded-lg bg-gradient-to-r from-yellow-500 to-orange-600 py-3 font-bold text-white transition hover:from-yellow-600 hover:to-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {upgradeLoading
                ? "Đang xử lý..."
                : isRenew
                  ? "Gia hạn ngay"
                  : "Nâng cấp ngay"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VIPUpgradeModal;
