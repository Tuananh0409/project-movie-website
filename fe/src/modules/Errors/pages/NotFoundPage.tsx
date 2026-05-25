import React from "react";
import { Home, Search } from "lucide-react";
import { ErrorPageLayout } from "@/components/ErrorPages";

export const NotFoundPage: React.FC = () => (
  <ErrorPageLayout
    code={404}
    title="Không tìm thấy trang"
    description="Đường dẫn có thể đã đổi hoặc không tồn tại. Quay về trang chủ hoặc dùng tìm kiếm để tìm anime."
    documentTitle="404 — Không tìm thấy — AnimeHub"
    actions={[
      {
        label: "Về trang chủ",
        to: "/",
        variant: "primary",
        icon: <Home size={18} />,
      },
      {
        label: "Tìm kiếm",
        to: "/search",
        variant: "secondary",
        icon: <Search size={18} />,
      },
    ]}
  />
);

export default NotFoundPage;
