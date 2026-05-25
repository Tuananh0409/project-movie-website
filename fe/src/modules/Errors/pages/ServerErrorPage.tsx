import React from "react";
import { Home, RefreshCw } from "lucide-react";
import { ErrorPageLayout } from "@/components/ErrorPages";

export const ServerErrorPage: React.FC = () => (
  <ErrorPageLayout
    code={500}
    title="Lỗi máy chủ"
    description="Đã xảy ra sự cố tạm thời. Vui lòng thử tải lại trang hoặc quay về trang chủ sau vài phút."
    documentTitle="500 — Lỗi máy chủ — AnimeHub"
    actions={[
      {
        label: "Tải lại",
        onClick: () => window.location.reload(),
        variant: "primary",
        icon: <RefreshCw size={18} />,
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

/** Giữ tên export cũ cho router */
export const FiveHundred = ServerErrorPage;

export default ServerErrorPage;
