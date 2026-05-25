import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "@/modules/Auth/store/store";
import { VIP_PACKAGES } from "@/constants/vip.constants";
import {
  PAYMENT_METHOD_LABELS,
  type PaymentMethod,
} from "@/constants/payment.constants";
import paymentAPI from "@/services/paymentAPI";
import clsx from "clsx";
import { motion } from "framer-motion";
import { Building2, Check, Zap, type LucideIcon } from "lucide-react";

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  icon: LucideIcon;
  title: string;
  description: string;
  selectedClass: string;
  iconSelected: string;
  iconDefault: string;
}[] = [
  {
    id: "bank_transfer",
    icon: Building2,
    title: PAYMENT_METHOD_LABELS.bank_transfer,
    description: "Quét mã QR hoặc chuyển khoản — nhập mã đơn sau khi CK",
    selectedClass:
      "border-violet-400 bg-gradient-to-br from-violet-600/25 to-violet-900/20 shadow-lg shadow-violet-500/25 ring-2 ring-violet-400/60 ring-offset-2 ring-offset-[#070720]",
    iconSelected: "bg-violet-500 text-white",
    iconDefault: "bg-violet-500/15 text-violet-400",
  },
  {
    id: "mock",
    icon: Zap,
    title: PAYMENT_METHOD_LABELS.mock,
    description: "Chỉ dùng thử — xác nhận ngay, không cần chuyển tiền",
    selectedClass:
      "border-amber-400 bg-gradient-to-br from-amber-600/25 to-amber-900/20 shadow-lg shadow-amber-500/25 ring-2 ring-amber-400/60 ring-offset-2 ring-offset-[#070720]",
    iconSelected: "bg-amber-500 text-white",
    iconDefault: "bg-amber-500/15 text-amber-400",
  },
];

export type VipModalMode = "upgrade" | "renew";

interface VIPUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode?: VipModalMode;
}

const VIPUpgradeModal: React.FC<VIPUpgradeModalProps> = ({
  isOpen,
  onClose,
  mode = "upgrade",
}) => {
  const isRenew = mode === "renew";
  const navigate = useNavigate();
  const { currentUser } = useSelector((state: RootState) => state.auth);
  const [selectedPackage, setSelectedPackage] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("bank_transfer");
  const [upgradeLoading, setUpgradeLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  const packages = [
    {
      days: VIP_PACKAGES.MONTHLY,
      name: "Gói 1 tháng",
      price: "29,000đ",
      description: "Truy cập VIP trong 30 ngày",
      savings: "",
    },
    {
      days: VIP_PACKAGES.QUARTERLY,
      name: "Gói 3 tháng",
      price: "79,000đ",
      description: "Truy cập VIP trong 90 ngày",
      savings: "Tiết kiệm 8%",
    },
    {
      days: VIP_PACKAGES.YEARLY,
      name: "Gói 1 năm",
      price: "199,000đ",
      description: "Truy cập VIP trong 365 ngày",
      savings: "Tiết kiệm 42%",
    },
  ];

  const handleUpgrade = async () => {
    if (selectedPackage === null || !currentUser?.id) return;

    try {
      setUpgradeLoading(true);
      const response = await paymentAPI.createPayment(
        currentUser.id,
        selectedPackage,
        paymentMethod,
        mode
      );
      const paymentData = response?.data || response;

      if (paymentData.success) {
        onClose();
        setSelectedPackage(null);

        navigate(
          `/payment?order_code=${paymentData.order_code}&package_days=${selectedPackage}&vip_action=${mode}`,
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
          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {packages.map((pkg) => (
              <div
                key={pkg.days}
                onClick={() => setSelectedPackage(pkg.days)}
                className={`relative cursor-pointer rounded-lg border-2 p-4 transition hover:scale-105 ${
                  selectedPackage === pkg.days
                    ? "border-yellow-500 bg-yellow-500/10 shadow-lg shadow-yellow-500/20"
                    : "border-gray-600 bg-[#1a1b3d] hover:border-gray-500"
                }`}
              >
                {pkg.savings && (
                  <div className="absolute -top-3 right-4 rounded-full bg-red-500 px-2 py-1 text-xs font-bold text-white">
                    {pkg.savings}
                  </div>
                )}

                <h3 className="mb-2 text-lg font-bold text-white">{pkg.name}</h3>
                <p className="mb-3 text-sm text-gray-300">{pkg.description}</p>
                <p className="text-2xl font-bold text-yellow-400">{pkg.price}</p>

                {selectedPackage === pkg.days && (
                  <div className="mt-3 rounded bg-yellow-500/20 p-2 text-center text-xs text-yellow-300">
                    ✓ Đã chọn
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Phương thức thanh toán */}
          <div className="mb-6">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
              <h3 className="text-sm font-bold uppercase tracking-wide text-white">
                Phương thức thanh toán
              </h3>
              <p className="text-xs text-gray-400">
                Đang chọn:{" "}
                <span
                  className={clsx(
                    "font-semibold",
                    paymentMethod === "bank_transfer"
                      ? "text-violet-300"
                      : "text-amber-300"
                  )}
                >
                  {PAYMENT_METHOD_LABELS[paymentMethod]}
                </span>
              </p>
            </div>

            <div
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              role="radiogroup"
              aria-label="Chọn phương thức thanh toán"
            >
              {PAYMENT_OPTIONS.map((opt) => {
                const selected = paymentMethod === opt.id;
                const Icon = opt.icon;
                return (
                  <motion.button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setPaymentMethod(opt.id)}
                    whileTap={{ scale: 0.98 }}
                    animate={{ scale: selected ? 1.02 : 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                    className={clsx(
                      "relative flex w-full items-start gap-3 rounded-xl border-2 p-4 text-left transition-all duration-200",
                      selected
                        ? opt.selectedClass
                        : "border-gray-600/70 bg-[#12122a] opacity-55 hover:border-gray-500 hover:opacity-80"
                    )}
                  >
                    {selected && (
                      <span className="absolute -top-2.5 right-3 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-gray-900 shadow-md">
                        Đang chọn
                      </span>
                    )}

                    <span
                      className={clsx(
                        "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                        selected
                          ? opt.id === "bank_transfer"
                            ? "border-violet-300 bg-violet-500"
                            : "border-amber-300 bg-amber-500"
                          : "border-gray-500 bg-transparent"
                      )}
                      aria-hidden
                    >
                      {selected && (
                        <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
                      )}
                    </span>

                    <span
                      className={clsx(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors",
                        selected ? opt.iconSelected : opt.iconDefault
                      )}
                      aria-hidden
                    >
                      <Icon size={22} />
                    </span>

                    <div className="min-w-0 flex-1 pt-0.5">
                      <p
                        className={clsx(
                          "text-sm font-bold transition-colors",
                          selected ? "text-white" : "text-gray-400"
                        )}
                      >
                        {opt.title}
                      </p>
                      <p
                        className={clsx(
                          "mt-1 text-xs leading-relaxed transition-colors",
                          selected ? "text-gray-200" : "text-gray-500"
                        )}
                      >
                        {opt.description}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            <p className="mt-3 rounded-lg border border-white/5 bg-[#1a1b3d]/60 px-3 py-2 text-center text-xs text-gray-400">
              {paymentMethod === "bank_transfer"
                ? "Bạn sẽ nhận mã QR và thông tin chuyển khoản ở bước thanh toán tiếp theo."
                : "Chế độ demo: bấm xác nhận trên trang thanh toán là hoàn tất, không cần CK."}
            </p>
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
              disabled={selectedPackage === null || upgradeLoading}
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
