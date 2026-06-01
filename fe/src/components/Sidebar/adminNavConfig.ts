import {
  LayoutDashboard,
  Users,
  Film,
  Clapperboard,
  FolderOpen,
  MessageSquare,
  CreditCard,
  Crown,
  type LucideIcon,
} from "lucide-react";

export interface AdminNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

export const adminPageTitles: Record<string, string> = {
  "/admin": "Tổng quan",
  "/admin/dashboard": "Tổng quan",
  "/admin/users": "Quản lý người dùng",
  "/admin/movies": "Quản lý phim",
  "/admin/episodes": "Quản lý tập phim",
  "/admin/category": "Quản lý thể loại",
  "/admin/comments": "Quản lý bình luận",
  "/admin/payments": "Quản lý thanh toán VIP",
  "/admin/vip-packages": "Quản lý gói VIP",
};

/** Nav items shown in sidebar (deduplicated) */
export const sidebarNavItems: AdminNavItem[] = [
  { to: "/admin/dashboard", label: "Tổng quan", icon: LayoutDashboard, end: true },
  { to: "/admin/users", label: "Người dùng", icon: Users },
  { to: "/admin/movies", label: "Phim", icon: Film },
  { to: "/admin/episodes", label: "Tập phim", icon: Clapperboard },
  { to: "/admin/category", label: "Thể loại", icon: FolderOpen },
  { to: "/admin/comments", label: "Bình luận", icon: MessageSquare },
  { to: "/admin/vip-packages", label: "Gói VIP", icon: Crown },
  { to: "/admin/payments", label: "Thanh toán VIP", icon: CreditCard },
];
