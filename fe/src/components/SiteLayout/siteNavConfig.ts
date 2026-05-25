/** Link trên menu header (tìm kiếm chỉ qua icon 🔍) */
export const SITE_NAV_LINKS = [{ to: "/", label: "Trang chủ", end: true }] as const;

export const SITE_FOOTER_LINKS = {
  explore: [
    { to: "/", label: "Trang chủ" },
    { to: "/search", label: "Tìm kiếm" },
  ],
  account: [
    { to: "/login", label: "Đăng nhập" },
    { to: "/signup", label: "Đăng ký" },
    { to: "/profile", label: "Hồ sơ" },
    { to: "/payment-history", label: "Lịch sử thanh toán" },
  ],
  legal: [
    { to: "#", label: "Chính sách bảo mật" },
    { to: "#", label: "Điều khoản dịch vụ" },
  ],
} as const;
