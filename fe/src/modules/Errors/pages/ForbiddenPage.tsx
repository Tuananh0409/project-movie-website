import React from "react";
import { Home, LogIn } from "lucide-react";
import { ErrorPageLayout } from "@/components/ErrorPages";

export const ForbiddenPage: React.FC = () => (
  <ErrorPageLayout
    code={403}
    title="Không có quyền truy cập"
    description="Bạn cần đăng nhập bằng tài khoản quản trị hoặc quay về khu vực dành cho người xem."
    documentTitle="403 — Từ chối truy cập — AnimeHub"
    actions={[
      {
        label: "Đăng nhập",
        to: "/login",
        variant: "primary",
        icon: <LogIn size={18} />,
      },
      {
        label: "Về trang chủ",
        to: "/",
        variant: "secondary",
        icon: <Home size={18} />,
      },
    ]}
  />
);

export default ForbiddenPage;
